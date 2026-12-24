/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";
/* SQL 실전: 브라우저 안에서 도는 작은 SQL 해석기와 레슨 4개.
   실행 과정을 단계(FROM → JOIN → WHERE → …)로 남겨서, 줄 블록이 걸러지고 묶이는 모습을 그려요. */
document.head.insertAdjacentHTML("beforeend",`<style>.duo{display:flex;gap:8px}.duo .btn.pick{margin:0;padding:7px 6px;flex:1;width:auto;white-space:nowrap}.duo .btn.pick+.btn.pick{margin:0}.ctl textarea{border:1px solid var(--line2)}.goal{margin:0 0 8px!important}.ctl{margin:8px 0;padding:9px 11px}
@media(min-width:781px){.res{display:none}}.res{max-height:190px;overflow:auto;scrollbar-width:thin}.res .calc{margin:0}.res th{position:sticky;top:0;background:var(--panel)}.sqlerr{color:var(--bad)!important;font-weight:600}:root[data-theme="dark"] .sqlerr{color:var(--bad-l)!important}.ctl pre{margin:0;font:13px/1.55 var(--mono);white-space:pre-wrap}</style>`);

/* ═════════ 가게 데이터 (지어낸 꽃집) ═════════ */
const T=(cols,rows)=>({cols,rows:rows.map(r=>Object.fromEntries(cols.map((c,i)=>[c,r[i]])))});
const DB={
  flowers:T(["id","name","color","price"],[[1,"장미","빨강",3000],[2,"튤립","노랑",2500],[3,"백합","하양",4000],[4,"해바라기","노랑",3500],[5,"안개꽃","하양",1500],[6,"수국","파랑",6000],[7,"카네이션","빨강",2000],[8,"데이지","하양",1200]]),
  customers:T(["id","name","town"],[[1,"가람","언덕길"],[2,"나래","강변"],[3,"다온","시장통"],[4,"라희","언덕길"],[5,"마루","강변"],[6,"바다","시장통"]]),
  orders:T(["id","customer_id","flower_id","qty","day"],[[1,1,1,3,"월"],[2,2,2,5,"월"],[3,1,3,1,"화"],[4,3,5,4,"화"],[5,4,1,2,"수"],[6,2,4,2,"수"],[7,1,6,1,"목"],[8,5,2,3,"목"],[9,3,1,5,"금"],[10,1,8,12,"금"],[11,4,3,2,"토"],[12,2,1,1,"토"]])
};

/* ═════════ 작은 SQL 해석기 ═════════ */
class SqlError extends Error{}
const fail=m=>{ throw new SqlError(m); };
const KW=new Set("SELECT DISTINCT FROM WHERE GROUP BY HAVING ORDER LIMIT OFFSET JOIN INNER LEFT OUTER ON AS AND OR NOT IN BETWEEN LIKE IS NULL CASE WHEN THEN ELSE END ASC DESC RIGHT FULL CROSS UNION".split(" "));
const AGG=new Set(["COUNT","SUM","AVG","MIN","MAX"]), FN={ROUND:[1,2],ABS:[1,1],COALESCE:[2,9],LENGTH:[1,1],UPPER:[1,1],LOWER:[1,1]};
function tokens(s){
  const out=[], re=/\s+|--[^\n]*|'((?:[^']|'')*)'|"([^"]+)"|(\d+(?:\.\d+)?)|([\p{L}_][\p{L}\p{N}_]*)|(<>|!=|<=|>=|\|\||[=<>+\-*\/%(),.;])/uy; let i=0;
  while(i<s.length){ re.lastIndex=i; const m=re.exec(s); if(!m){ if(s[i]==="'") fail("작은따옴표(')를 닫아 주세요."); fail(/[‘’“”]/.test(s[i])?"둥근 따옴표는 쓸 수 없어요. 키보드의 곧은 작은따옴표(')를 써 주세요.":`알 수 없는 글자예요: ${s[i]}`); }
    i=re.lastIndex; if(m[1]!==undefined) out.push({k:"str",v:m[1].replace(/''/g,"'")}); else if(m[2]) out.push({k:"id",v:m[2]}); else if(m[3]) out.push({k:"num",v:+m[3],f:m[3].includes("."),raw:m[3]}); else if(m[4]){ const u=m[4].toUpperCase(); out.push(KW.has(u)?{k:"kw",v:u}:{k:"id",v:m[4]}); } else if(m[5]) out.push({k:"op",v:m[5]==="!="?"<>":m[5]}); }
  return out;
}
function parse(sql){
  const ts=tokens(sql); let i=0; const pk=()=>ts[i]||{k:"end",v:""}, is=(v,n=0)=>{ const t=ts[i+n]; return !!t&&(t.k==="kw"||t.k==="op")&&t.v===v; }, eat=v=>is(v)&&(i++,true), say=t=>t.k==="end"?"끝":`‘${t.v}’`;
  const need=(v,why)=>eat(v)||fail(why||`${say(pk())} 자리에 ${v}가 와야 해요.`);
  const name=why=>{ const t=pk(); if(t.k!=="id") fail(`${why} 이름이 와야 하는데 ${say(t)}이(가) 왔어요.`); i++; return t.v; };
  const bin=(op,l,r)=>({k:"bin",op,l,r});
  const or=()=>{ let l=and(); while(eat("OR")) l=bin("OR",l,and()); return l; }, and=()=>{ let l=not(); while(eat("AND")) l=bin("AND",l,not()); return l; }, not=()=>eat("NOT")?{k:"not",e:not()}:cmp();
  const cmp=()=>{ let l=add(); for(;;){ if(eat("IS")){ const n=eat("NOT"); need("NULL","IS 뒤에는 NULL이나 NOT NULL이 와야 해요."); l={k:"isnull",e:l,n}; continue; }
      const n=is("NOT")&&(is("IN",1)||is("LIKE",1)||is("BETWEEN",1))&&eat("NOT"); if(eat("IN")){ need("(","IN 뒤에는 괄호로 값을 묶어 주세요. 예) IN ('월', '화')"); if(is("SELECT")) fail("괄호 안의 SELECT(서브쿼리)는 이 연습장에 없어요."); const list=[]; do list.push(add()); while(eat(",")); need(")","괄호를 닫아 주세요."); l={k:"in",e:l,list,n}; continue; }
      if(eat("LIKE")){ l={k:"like",e:l,p:add(),n}; continue; } if(eat("BETWEEN")){ const a=add(); need("AND","BETWEEN은 ‘BETWEEN 1000 AND 2000’처럼 써요."); l={k:"between",e:l,a,b:add(),n}; continue; }
      const op=["=","<>","<=",">=","<",">"].find(o=>is(o)); if(!op) return l; i++; if(is("=")) fail("같은지 비교할 때는 = 하나만 써요."); l=bin(op,l,add()); } };
  const add=()=>{ let l=mul(); for(;;){ const op=["+","-"].find(o=>is(o)); if(!op) return l; i++; l=bin(op,l,mul()); } }, mul=()=>{ let l=cat(); for(;;){ const op=["*","/","%"].find(o=>is(o)); if(!op) return l; i++; l=bin(op,l,cat()); } }, cat=()=>{ let l=una(); while(eat("||")) l=bin("||",l,una()); return l; }, una=()=>eat("-")?{k:"neg",e:una()}:eat("+")?una():prim();
  const prim=()=>{ const t=pk(); if(t.k==="num"||t.k==="str"){ i++; return {k:"lit",v:t.v,f:t.f}; } if(eat("NULL")) return {k:"lit",v:null}; if(eat("(")){ if(is("SELECT")) fail("괄호 안의 SELECT(서브쿼리)는 이 연습장에 없어요."); const e=or(); need(")","괄호를 닫아 주세요."); return e; }
    if(eat("CASE")){ const base=is("WHEN")?null:or(), w=[]; while(eat("WHEN")){ const c=or(); need("THEN","WHEN 조건 뒤에는 THEN이 와야 해요."); w.push([c,or()]); } if(!w.length) fail("CASE 안에는 WHEN이 하나 이상 있어야 해요."); const el=eat("ELSE")?or():null; need("END","CASE는 END로 끝나야 해요."); return {k:"case",base,w,el}; }
    if(t.k==="id"){ i++; if(eat("(")){ const n=t.v.toUpperCase(); if(!AGG.has(n)&&!FN[n]) fail(`${t.v}() 함수는 이 연습장에 없어요. 쓸 수 있는 함수: COUNT, SUM, AVG, MIN, MAX, ROUND, ABS, COALESCE, LENGTH`); const f={k:"fn",n,args:[],d:eat("DISTINCT")}; if(eat("*")){ if(n!=="COUNT") fail(`${n}(*)는 쓸 수 없어요. 열 이름을 넣어 주세요.`); f.star=true; } else if(!is(")")) do f.args.push(or()); while(eat(",")); need(")","괄호를 닫아 주세요."); const [a,b]=AGG.has(n)?[1,1]:FN[n]; if(!f.star&&(f.args.length<a||f.args.length>b)) fail(`${n}() 괄호 안의 값 개수가 맞지 않아요.`); return f; }
      if(eat(".")){ if(eat("*")) return {k:"star",t:t.v}; return {k:"col",t:t.v,n:name("점(.) 뒤에는 열")}; } return {k:"col",n:t.v}; }
    fail(t.k==="end"?"문장이 중간에 끝났어요. 뒤에 무언가 더 필요해요.":t.k==="kw"?`${t.v} 앞에 빠진 것이 있거나 쉼표가 하나 더 있어요.`:`${say(t)} 자리가 이상해요. 앞뒤를 확인해 주세요.`); };
  if(!ts.length) fail("SQL을 적어 주세요."); if(!is("SELECT")){ const w=String(pk().v).toUpperCase(); fail(/^(INSERT|UPDATE|DELETE|DROP|CREATE|ALTER)$/.test(w)?`${w}는 데이터를 바꾸는 명령이에요. 여기서는 조회(SELECT)만 연습해요.`:"조회는 SELECT로 시작해요."); } i++;
  const q={distinct:eat("DISTINCT"),items:[],from:[],group:[],order:[]};
  if(is("FROM")) fail("SELECT 뒤에 보고 싶은 열을 적어 주세요. 모두 보려면 *예요.");
  do{ const s=i; if(eat("*")){ q.items.push({e:{k:"star"}}); continue; } const e=or(); let as=null; if(eat("AS")) as=pk().k==="str"?ts[i++].v:name("AS 뒤에는"); else if(pk().k==="id") as=ts[i++].v; const txt=ts.slice(s,i).map(t=>t.raw??t.v).join(" "); q.items.push({e,as,txt}); } while(eat(","));
  need("FROM",`${say(pk())} 자리가 이상해요. 열 사이에 쉼표(,)가 빠졌거나 FROM 표이름이 없어요.`);
  const table=j=>{ const n=name("표"), key=Object.keys(DB).find(k=>k===n.toLowerCase()); if(!key) fail(`‘${n}’이라는 표는 없어요. 있는 표: ${Object.keys(DB).join(", ")}`); let as=n; if(eat("AS")) as=name("AS 뒤에는"); else if(pk().k==="id") as=ts[i++].v; if(q.from.some(f=>f.as===as)) fail(`‘${as}’가 두 번 나왔어요. 별칭을 다르게 붙여 주세요.`); const f={t:key,as,j}; if(j){ need("ON","JOIN 뒤에는 ON으로 무엇이 같은 줄끼리 이을지 적어 주세요."); } q.from.push(f); if(j) f.on=or(); };
  table(null); for(;;){ if(is("RIGHT")||is("FULL")||is("CROSS")) fail(`${pk().v} JOIN은 이 연습장에 없어요. JOIN이나 LEFT JOIN을 써 주세요.`); if(eat("JOIN")) table("inner"); else if(is("INNER")){ i++; need("JOIN"); table("inner"); } else if(is("LEFT")){ i++; eat("OUTER"); need("JOIN"); table("left"); } else break; }
  if(is(",")) fail("표를 이을 때는 쉼표 대신 JOIN … ON …을 써 주세요.");
  if(eat("WHERE")) q.where=or(); if(eat("GROUP")){ need("BY","GROUP 뒤에는 BY가 와야 해요."); do q.group.push(or()); while(eat(",")); } if(eat("HAVING")) q.having=or();
  if(eat("ORDER")){ need("BY","ORDER 뒤에는 BY가 와야 해요."); do{ const e=or(); q.order.push({e,desc:eat("DESC")||(eat("ASC"),false)}); } while(eat(",")); }
  if(eat("LIMIT")){ const t=pk(); if(t.k!=="num"||t.f) fail("LIMIT 뒤에는 줄 수를 숫자로 적어 주세요."); i++; q.limit=t.v; if(eat("OFFSET")){ const o=pk(); if(o.k!=="num") fail("OFFSET 뒤에는 숫자를 적어 주세요."); i++; q.offset=o.v; } }
  eat(";"); if(i<ts.length){ const t=pk(); fail(["WHERE","GROUP","HAVING","ORDER","LIMIT","JOIN","LEFT","INNER"].includes(t.v)?`${t.v}의 자리가 달라요. 순서는 SELECT → FROM → JOIN → WHERE → GROUP BY → HAVING → ORDER BY → LIMIT예요.`:t.v==="UNION"?"UNION은 이 연습장에 없어요.":`${say(t)}부터 읽을 수 없어요. 철자나 쉼표를 확인해 주세요.`); }
  return q;
}
const sub=e=>!e||typeof e!=="object"?[]:e.k==="bin"?[e.l,e.r]:e.k==="fn"?e.args:e.k==="case"?[e.base,...e.w.flat(),e.el].filter(Boolean):e.k==="in"?[e.e,...e.list]:e.k==="between"?[e.e,e.a,e.b]:e.k==="like"?[e.e,e.p]:e.e?[e.e]:[];
const hasAgg=e=>e.k==="fn"&&AGG.has(e.n)||sub(e).some(hasAgg), isFloat=e=>e.k==="lit"?!!e.f:e.k==="fn"?!["COUNT","LENGTH"].includes(e.n)&&(["AVG","ROUND"].includes(e.n)||e.args.some(isFloat)):sub(e).some(isFloat);
const cmpv=(a,b)=>a===b?0:a===null?-1:b===null?1:typeof a!==typeof b?(typeof a==="number"?-1:1):a<b?-1:1;
function runSQL(sql){
  const q=parse(sql), stages=[], al=q.from.map(f=>f.as), tb=Object.fromEntries(q.from.map(f=>[f.as,DB[f.t]])), outNames=new Map();
  // 열 이름이 어느 표의 것인지 정하기
  const bind=(e,where,seen=al)=>{ if(!e) return; if(e.k==="star") fail("*는 SELECT 바로 뒤에서만 쓸 수 있어요."); if(e.k==="col"){
      if(e.t){ const a=al.find(x=>x.toLowerCase()===e.t.toLowerCase()); if(!a) fail(`‘${e.t}’라는 표나 별칭은 FROM에 없어요. 지금 있는 것: ${al.join(", ")}`); if(!seen.includes(a)) fail(`‘${e.t}’ 표는 아직 잇지 않았어요. JOIN 순서를 확인해 주세요.`); e.t=a; }
      else { const c=seen.filter(a=>tb[a].cols.includes(e.n.toLowerCase())); if(!c.length){ if(outNames.has(e.n)) fail(where==="WHERE"?`‘${e.n}’은 SELECT에서 붙인 별칭이에요. WHERE가 먼저 실행돼서 아직 쓸 수 없어요. 원래 식을 적어 주세요.`:`${where}에서는 별칭 ‘${e.n}’ 대신 원래 식을 적어 주세요.`); fail(`‘${e.n}’이라는 열은 없어요. 있는 열: ${[...new Set(seen.flatMap(a=>tb[a].cols))].join(", ")}. 글자 값이라면 작은따옴표로 감싸 주세요.`); } if(c.length>1) fail(`‘${e.n}’은 여러 표에 있어요. ${c[0]}.${e.n}처럼 표를 함께 적어 주세요.`); e.t=c[0]; }
      const n=e.n.toLowerCase(); if(!tb[e.t].cols.includes(n)) fail(`${e.t} 표에는 ‘${e.n}’ 열이 없어요. 있는 열: ${tb[e.t].cols.join(", ")}`); e.n=n; } sub(e).forEach(x=>bind(x,where,seen)); };
  q.items=q.items.flatMap(it=>{ if(it.e.k!=="star") return [it]; const w=it.e.t?al.filter(a=>a.toLowerCase()===it.e.t.toLowerCase()):al; if(!w.length) fail(`‘${it.e.t}’라는 표나 별칭은 FROM에 없어요.`); return w.flatMap(a=>tb[a].cols.map(n=>({e:{k:"col",t:a,n},txt:n}))); });
  q.items.forEach(it=>{ if(it.as) outNames.set(it.as,it); });
  q.from.forEach((f,i)=>{ if(f.on){ bind(f.on,"ON",al.slice(0,i+1)); if(hasAgg(f.on)) fail("ON에는 집계 함수를 쓸 수 없어요."); } });
  bind(q.where,"WHERE"); if(q.where&&hasAgg(q.where)) fail("WHERE에는 COUNT 같은 집계 함수를 쓸 수 없어요. 묶은 뒤에 거르려면 HAVING을 써요.");
  q.items.forEach(it=>bind(it.e,"SELECT"));
  const alias=(e,pos)=>{ if(pos&&e.k==="lit"&&Number.isInteger(e.v)){ if(!q.items[e.v-1]) fail(`${e.v}번째 열은 없어요.`); return q.items[e.v-1].e; } return e.k==="col"&&!e.t&&outNames.has(e.n)?outNames.get(e.n).e:null; };
  q.group=q.group.map(e=>alias(e,true)||(bind(e,"GROUP BY"),e)); if(q.group.some(hasAgg)) fail("GROUP BY에는 집계 함수를 쓸 수 없어요."); bind(q.having,"HAVING"); q.order.forEach(o=>{ o.e=alias(o.e,true)||(bind(o.e,"ORDER BY"),o.e); });
  const all=[...q.items.map(i=>i.e),...(q.having?[q.having]:[]),...q.order.map(o=>o.e)], agg=q.group.length>0||all.some(hasAgg), same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  if(q.having&&!agg) fail("HAVING은 GROUP BY로 묶은 다음에 써요.");
  const nested=e=>e.k==="fn"&&AGG.has(e.n)?e.args.some(hasAgg):sub(e).some(nested); if(all.some(nested)) fail("집계 함수 안에 집계 함수를 또 넣을 수는 없어요.");
  if(agg) all.forEach(function ck(e){ if(q.group.some(g=>same(g,e))||e.k==="fn"&&AGG.has(e.n)) return; if(e.k==="col") fail(q.group.length?`‘${e.n}’은 GROUP BY에 없어서 묶음 안의 어느 줄 값을 쓸지 정할 수 없어요. GROUP BY에 더하거나 집계 함수로 감싸 주세요.`:`집계 함수와 ‘${e.n}’ 열을 함께 보려면 GROUP BY ${e.n}이 필요해요.`); sub(e).forEach(ck); });
  // 식 계산. 조건은 참 1, 거짓 0, 모름 null
  const num=(v,op)=>{ if(typeof v!=="number") fail(`글자 ‘${v}’로는 ${op} 계산을 할 수 없어요.`); return v; };
  const ev=(e,rec,grp)=>{ const r=x=>ev(x,rec,grp); switch(e.k){
    case "lit": return e.v; case "col": return rec[e.t].row?rec[e.t].row[e.n]:null; case "neg": { const v=r(e.e); return v===null?null:-num(v,"-"); } case "not": { const v=r(e.e); return v===null?null:v?0:1; }
    case "isnull": return (r(e.e)===null)!==!!e.n?1:0;
    case "in": { const v=r(e.e); if(v===null) return null; const l=e.list.map(r); l.forEach(x=>typ(v,x)); return l.includes(v)?(e.n?0:1):l.includes(null)?null:e.n?1:0; }
    case "between": { const v=r(e.e), a=r(e.a), b=r(e.b); typ(v,a); typ(v,b); const lo=v===null||a===null?null:v>=a, hi=v===null||b===null?null:v<=b, t=lo===false||hi===false?false:lo===null||hi===null?null:true; return t===null?null:t!==!!e.n?1:0; }
    case "like": { const v=r(e.e), p=r(e.p); if(v===null||p===null) return null; return new RegExp("^"+String(p).replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/%/g,"[^]*").replace(/_/g,"[^]")+"$","iu").test(String(v))!==!!e.n?1:0; }
    case "case": { for(const [c,v] of e.w){ const t=e.base?(x=>x!==null&&x===r(e.base))(r(c)):r(c); if(t) return r(v); } return e.el?r(e.el):null; }
    case "fn": { if(AGG.has(e.n)){ if(e.star) return grp.length; let v=grp.map(g=>ev(e.args[0],g,null)).filter(x=>x!==null); if(e.d) v=[...new Set(v)]; if(e.n==="COUNT") return v.length; if(!v.length) return null; if(e.n==="MIN"||e.n==="MAX") return v.reduce((a,b)=>(cmpv(a,b)<0)===(e.n==="MIN")?a:b); const s=v.reduce((a,b)=>a+num(b,e.n),0); return e.n==="SUM"?s:s/v.length; }
      const a=e.args.map(r); if(e.n==="COALESCE") return a.find(x=>x!==null)??null; if(a[0]===null) return null; if(e.n==="ROUND"){ const k=10**(a[1]??0), x=num(a[0],"ROUND"); return Math.sign(x)*Math.round(Math.abs(x)*k+1e-9)/k; } if(e.n==="ABS") return Math.abs(num(a[0],"ABS")); const s=String(a[0]); return e.n==="LENGTH"?[...s].length:e.n==="UPPER"?s.toUpperCase():s.toLowerCase(); }
    case "bin": { const a=r(e.l), o=e.op; if(o==="AND"){ if(a!==null&&!a) return 0; const b=r(e.r); return b!==null&&!b?0:a===null||b===null?null:1; } if(o==="OR"){ if(a) return 1; const b=r(e.r); return b?1:a===null||b===null?null:0; } const b=r(e.r); if(a===null||b===null) return null;
      if(o==="||") return String(a)+String(b); if("+-*/%".includes(o)){ num(a,o); num(b,o); if(o==="+") return a+b; if(o==="-") return a-b; if(o==="*") return a*b; if(!b) return null; if(o==="%") return Math.trunc(a)%Math.trunc(b); return isFloat(e.l)||isFloat(e.r)?a/b:Math.trunc(a/b); }
      typ(a,b); return ({"=":a===b,"<>":a!==b,"<":a<b,">":a>b,"<=":a<=b,">=":a>=b})[o]?1:0; } } };
  const typ=(a,b)=>{ if(a!==null&&b!==null&&typeof a!==typeof b) fail(`숫자와 글자(‘${typeof a==="string"?a:b}’)는 비교할 수 없어요. 숫자에는 따옴표를 붙이지 않아요.`); };
  // 그림에 쓸 열: 표가 하나면 모두, 여러 개면 쿼리에 나온 열만
  const used=new Set(); [...all,...q.group,...(q.where?[q.where]:[]),...q.from.map(f=>f.on).filter(Boolean)].forEach(function go(e){ if(e.k==="col") used.add(e.t+"."+e.n); sub(e).forEach(go); });
  const show=a=>al.length===1?tb[a].cols:tb[a].cols.filter(c=>used.has(a+"."+c)), cell=(a,c,r)=>({id:`${a}:${c}:${r.uid}`,v:r.row?r.row[c]:null});
  const head=as=>as.flatMap(a=>show(a).map(c=>({id:`h:${a}:${c}`,v:c}))), body=(as,recs)=>recs.map(r=>({g:r.g||0,cells:as.flatMap(a=>show(a).map(c=>cell(a,c,r[a])))}));
  const raw=a=>tb[a].rows.map((row,i)=>({[a]:{row,uid:i+1}})), rest=as=>al.filter(a=>!as.includes(a)).map(a=>({title:a===q.from[al.indexOf(a)].t?a:`${q.from[al.indexOf(a)].t} (${a})`,head:head([a]),rows:body([a],raw(a))})), titleOf=as=>as.length>1?"이어진 표":rest(al.filter(a=>a!==as[0]))[0].title;
  const push=(name,as,recs,title)=>stages.push({name,n:recs.length,tables:[{title:title||titleOf(as),head:head(as),rows:body(as,recs)},...(name.startsWith("JOIN")||name.startsWith("LEFT")||name==="FROM"?rest(as):[])]});
  let recs=raw(al[0]), on=[al[0]]; push("FROM",on,recs);
  q.from.slice(1).forEach(f=>{ const cnt={}, right=tb[f.as].rows, out=[]; let nul=0; const tag=i=>{ cnt[i]=(cnt[i]||0)+1; return cnt[i]>1?`${i}d${cnt[i]}`:i; }; for(const r of recs){ const m=right.map((row,i)=>({row,i:i+1})).filter(({row})=>ev(f.on,{...r,[f.as]:{row}})); if(m.length) m.forEach(({row,i},k)=>{ const c={}; for(const a of on) c[a]=k?{row:r[a].row,uid:r[a].uid+"c"+k+f.as}:r[a]; out.push({...c,[f.as]:{row,uid:tag(i)}}); }); else if(f.j==="left") out.push({...r,[f.as]:{row:null,uid:"null"+(++nul)}}); } if(out.length>400) fail("이어진 줄이 너무 많아요. ON 조건을 확인해 주세요."); recs=out; on=[...on,f.as]; push(f.j==="left"?"LEFT JOIN":"JOIN",on,recs); });
  if(q.where){ recs=recs.filter(r=>ev(q.where,r)); push("WHERE",on,recs); }
  let units; if(agg){ const m=new Map(); if(q.group.length) recs.forEach(r=>{ const k=JSON.stringify(q.group.map(e=>ev(e,r))); m.has(k)?m.get(k).push(r):m.set(k,[r]); }); else m.set("",recs); let gs=[...m.values()]; const flat=g=>g.flatMap((x,i)=>x.map(r=>({...r,g:i}))); if(q.group.length) push("GROUP BY",on,flat(gs),`묶음 ${gs.length}개`);
    if(q.having){ gs=gs.filter(g=>ev(q.having,g[0]||nullRec(),g)); push("HAVING",on,flat(gs),`묶음 ${gs.length}개`); } units=gs.map((g,i)=>({r:g[0]||nullRec(),g,key:"g"+(g[0]?on.map(a=>g[0][a].uid).join("_"):i)})); } else units=recs.map(r=>({r,g:null,key:on.map(a=>r[a].uid).join("_")}));
  function nullRec(){ return Object.fromEntries(al.map(a=>[a,{row:null,uid:"n"}])); }
  const cols=q.items.map(it=>it.as||it.txt.replace(/ ([.(),]) ?/g,"$1").replace(/\( /g,"(")); let rows=units.map(u=>({u,v:q.items.map(it=>ev(it.e,u.r,u.g)),o:q.order.map(o=>ev(o.e,u.r,u.g))}));
  const seen=new Set(), plainId=q.items.map(it=>it.e.k==="col"&&!seen.has(it.e.t+it.e.n)&&seen.add(it.e.t+it.e.n)), done=(name,rs)=>stages.push({name,n:rs.length,tables:[{title:"결과",head:q.items.map((it,i)=>({id:plainId[i]?`h:${it.e.t}:${it.e.n}`:`hx${i}`,v:cols[i]})),rows:rs.map(x=>({g:0,cells:q.items.map((it,i)=>({id:plainId[i]?`${it.e.t}:${it.e.n}:${x.u.r[it.e.t].uid}`:`x${i}:${x.u.key}`,v:x.v[i],calc:!plainId[i]}))}))}]});
  done("SELECT",rows); if(q.distinct){ const k=new Set(); rows=rows.filter(x=>{ const j=JSON.stringify(x.v); return !k.has(j)&&k.add(j); }); done("DISTINCT",rows); }
  if(q.order.length){ rows=rows.map((x,i)=>[x,i]).sort(([a,i],[b,j])=>{ for(let k=0;k<q.order.length;k++){ const c=cmpv(a.o[k],b.o[k]); if(c) return q.order[k].desc?-c:c; } return i-j; }).map(x=>x[0]); done("ORDER BY",rows); }
  if(q.limit!==undefined){ rows=rows.slice(q.offset||0,(q.offset||0)+q.limit); done("LIMIT",rows); }
  return {stages,cols,rows:rows.map(x=>x.v),ordered:q.order.length>0};
}
// 정답과 비교. 순서를 물었다면 마지막 열의 순서까지 봐요(동점끼리는 어느 쪽이 먼저든 맞아요).
const sameResult=(a,b)=>{ if(b.ordered&&a.rows.map(r=>val(r.at(-1))).join()!==b.rows.map(r=>val(r.at(-1))).join()) return false; const k=r=>JSON.stringify(r.map(v=>typeof v==="number"?+v.toFixed(4):v)), x=a.rows.map(k), y=b.rows.map(k); x.sort(); y.sort(); return a.cols.length===b.cols.length&&x.join()===y.join(); };

/* ═════════ 그림 ═════════ */
const val=v=>v===null?"NULL":typeof v==="number"?String(+v.toFixed(2)):v;
const DESC={FROM:"표를 펼쳐요",JOIN:"조건에 맞는 줄끼리 이어요","LEFT JOIN":"왼쪽은 모두 남기며 이어요",WHERE:"맞는 줄만 남겨요","GROUP BY":"같은 값끼리 묶어요",HAVING:"묶음을 걸러요",SELECT:"볼 열만 남겨요",DISTINCT:"같은 줄은 하나로","ORDER BY":"순서대로 놓아요",LIMIT:"위에서 몇 줄만"};
function sheet(st,{pills=[]}={}){
  const B=[], L=[], MAX=13, tw=st.tables.map(t=>t.head.map((h,i)=>Math.max(48,textW(String(h.v),16)+20,...t.rows.map(r=>textW(val(r.cells[i].v),17)+20)))), sum=a=>a.reduce((x,y)=>x+y+5,0), total=tw.reduce((a,w)=>a+sum(w)+70,-70);
  let x=-total/2; const tall=Math.max(...st.tables.map(t=>Math.min(MAX,t.rows.length))), y0=-tall*19;
  st.tables.forEach((t,k)=>{ const w=tw[k], cut=t.rows.slice(0,t.rows.length>MAX?MAX-1:MAX); let at=x; const xs=w.map(v=>{ const p=at; at+=v+5; return p; });
    t.head.forEach((h,i)=>B.push({id:h.id,x:xs[i],y:y0-46,z:0,w:w[i],d:34,h:16,top:h.v,ts:16,tone:"dark",delay:i*40}));
    const name=t.title+(t.title==="결과"?` ${t.rows.length}줄`:""); B.push({id:"t"+k,x,y:y0-85,z:0,w:textW(name,17)+28,d:34,h:16,top:name,ts:17,tone:""}); // 표 이름은 머리글 뒤에 붙은 탭
    let y=y0; cut.forEach((r,j)=>{ if(j&&r.g!==cut[j-1].g) y+=16; r.cells.forEach((c,i)=>B.push({id:c.id,x:xs[i],y,z:0,w:w[i],d:32,h:10,top:val(c.v),ts:17,tone:c.v===null?"bad":c.calc?"acc":r.g%2?"sun":"",delay:j*35+i*15})); y+=37; });
    if(t.rows.length>MAX) L.push({id:"more"+k,x:x+sum(w)/2,y:y+14,z:0,dy:12,text:`… ${t.rows.length-MAX+1}줄 더`,tone:"mute"}); if(!t.rows.length) L.push({id:"none",x:x+sum(w)/2,y:y+20,z:0,dy:0,text:"남은 줄이 없어요",tone:"sun"});
    x+=sum(w)+70; });
  return {B,L:[...L,...pills]};
}

/* ═════════ 레슨 틀 ═════════ */
function lesson(o){
  return {real:"실제로는",legend:"지어낸 꽃집의 데이터예요. 결과는 실제로 계산한 값이에요.",
    init:()=>({step:0,q:"",ran:null,res:null,stage:0,err:"",ok:false,seen:0,mode:0}),
    enter:S=>{ const s=o.steps[S.step]; S.q=s.start||""; S.ran=null; S.err=""; S.ok=false; S.res=s.start?runSQL(s.start):null; S.stage=0; S.mode=0; },
    acts:{ run:S=>{ const ans=cur.steps[S.step].ans; if(S.ran!==S.q||!S.res||S.stage>=S.res.stages.length-1){ S.ok=false; try{ S.res=runSQL(S.q); S.err=""; }catch(e){ if(!(e instanceof SqlError)) throw e; S.err=e.message; S.ran=null; return false; } S.ran=S.q; S.stage=0; return; } S.stage++; if(S.stage<S.res.stages.length-1) return; S.ok=!!ans&&sameResult(S.res,runSQL(ans)); return false; },
      answer:S=>{ S.q=cur.steps[S.step].ans; S.err=""; S.ran=null; S.ok=false; S.res=runSQL(S.q); S.stage=0; } },
    hud:S=>{ const own=o.steps[S.step].hud; if(own) return own(S); const st=S.res?.stages[S.stage]; return st?[["지금 하는 일",`${st.name} · ${DESC[st.name]}`,1],["줄 수",st.n+"줄",0]]:[["표","3개",0]]; },...o};
}
const resTable=r=>`<div class="res">${table(r.cols.map(esc),r.rows.slice(0,50).map(x=>x.map(v=>esc(val(v)))))}</div>`;
// 긴 줄이 접히는 것까지 어림해서 편집기 높이를 정해요.
const rowsFor=q=>Math.max(4,Math.min(8,q.split("\n").reduce((a,l)=>a+Math.max(1,Math.ceil(l.length/31)),0)));
const lab=o=>({k:"직접 해보기",...o,scene:S=>sheet(S.res?S.res.stages[S.stage]:runSQL(o.start).stages[0]),
  c:S=>{ const fin=S.ran!==null&&S.res&&S.stage===S.res.stages.length-1; return `${S.ok?`<p class="ok-msg goal">✓ ${o.yes}</p>`:S.err?`<p class="goal sqlerr">${esc(S.err)}</p>`:`<p class="goal"><b>목표:</b> ${o.goal}${fin&&S.ran===S.q?" <b>실행은 됐지만 아직 목표와 달라요.</b>":""}</p>`}${ctl(editor("SQL을 고쳐서 실행하세요","q",S.q,rowsFor(S.q))+`<div class="duo">${playBtn("run","실행하기",850)}${act("answer","정답 넣기",1)}</div>`)}${fin&&!S.err?resTable(S.res):""}`; }});
const only=(sql,i)=>S=>sheet(runSQL(sql).stages.at(i));

/* ═════════ 1. 표에서 골라내기 ═════════ */
const Q1=lesson({id:"select",title:"표에서 골라내기",sub:"골목 꽃집의 꽃 목록에서 필요한 것만 꺼내 봐요.",
  goals:[["표, 줄, 열",0],["SELECT로 열 고르기",1],["WHERE로 줄 고르기",3],["순서대로 놓고 자르기",4],["계산한 열 만들기",5]],
  steps:[
    {n:"표",k:"개념",h:"데이터는 표에 들어 있어요",start:"SELECT * FROM flowers",
     b:`<p>SQL을 쓰는 데이터베이스는 데이터를 <b>표</b>로 보관해요. 가로 한 <b>줄</b>이 꽃 하나, 세로 한 <b>열</b>이 이름이나 값 같은 한 가지 정보예요.</p><p><b>SQL</b>은 이 표에 질문하는 언어예요. ‘어떤 표에서, 어떤 줄의, 어떤 열을 보여 줘’라고 말해요.</p>`,
     scene:()=>{ const s=sheet(runSQL("SELECT * FROM flowers").stages[0]), r=s.B.filter(b=>b.id.endsWith(":3")), c=s.B.filter(b=>b.id.startsWith("flowers:color:")); r.forEach(b=>b.tone="sun"); c.forEach(b=>b.tone=b.tone||"acc"); const e=r.at(-1), f=c.at(-1); return {B:s.B,L:[...s.L,{id:"row",x:e.x+e.w+60,y:e.y+16,z:5,dy:0,text:"한 줄 = 꽃 하나",tone:"sun"},{id:"col",x:f.x+f.w/2,y:f.y+f.d+22,z:0,dy:8,text:"한 열 = 색"}]}; }},
    lab({n:"열 고르기",h:"SELECT로 열을 골라요",b:`<p><b>SELECT</b> 뒤에 보고 싶은 열을, <b>FROM</b> 뒤에 표 이름을 적어요. 열은 쉼표로 나눠요. *는 ‘모든 열’이에요.</p>`,
     start:"SELECT name, color\nFROM flowers",ans:"SELECT name, price\nFROM flowers",goal:"꽃 이름(name)과 값(price)만 봐요.",yes:"두 열만 남았어요. 줄 수는 그대로예요."}),
    lab({n:"줄 고르기",h:"WHERE로 줄을 걸러요",b:`<p><b>WHERE</b> 뒤의 조건에 맞는 줄만 남아요. 크기는 &lt; &gt; &lt;= &gt;=, 같은지는 = 하나로 비교해요.</p>`,
     start:"SELECT name, price\nFROM flowers\nWHERE price < 2000",ans:"SELECT name, price\nFROM flowers\nWHERE price >= 3000",goal:"3000원 이상인 꽃의 이름과 값을 봐요.",yes:"네 가지 꽃이 남았어요."}),
    lab({n:"조건 묶기",h:"조건을 여러 개 걸어요",b:`<p><b>AND</b>는 둘 다, <b>OR</b>는 하나라도 맞으면 남겨요. 글자 값은 작은따옴표로 감싸요.</p>`,
     start:"SELECT name, color, price\nFROM flowers\nWHERE color = '하양'",ans:"SELECT name, color, price\nFROM flowers\nWHERE color = '하양' AND price < 3000",goal:"하양이면서 3000원보다 싼 꽃을 찾아요.",yes:"안개꽃과 데이지예요.",r:`여러 값 중 하나는 color IN ('빨강', '노랑'), ‘꽃’으로 끝나는 이름은 name LIKE '%꽃'처럼 찾아요.`}),
    lab({n:"순서와 개수",h:"순서대로 놓고 위에서 잘라요",b:`<p><b>ORDER BY</b>는 작은 것부터, 뒤에 <b>DESC</b>를 붙이면 큰 것부터 놓아요. <b>LIMIT</b>는 위에서 몇 줄만 남겨요.</p>`,
     start:"SELECT name, price\nFROM flowers\nORDER BY price",ans:"SELECT name, price\nFROM flowers\nORDER BY price DESC\nLIMIT 3",goal:"가장 비싼 꽃 3가지를 비싼 순서로 봐요.",yes:"수국, 백합, 해바라기 순이에요. ORDER BY가 없으면 순서는 정해져 있지 않아요."}),
    lab({n:"계산하기",h:"없는 열도 만들 수 있어요",b:`<p>SELECT에는 계산식도 쓸 수 있어요. <b>AS</b>로 결과 열에 이름을 붙여요. 파란빛이 도는 칸이 새로 계산한 값이에요.</p>`.replace("파란빛이 도는 칸","색이 칠해진 칸"),
     start:"SELECT name, price * 10 AS bundle\nFROM flowers",ans:"SELECT name, price * 0.8 AS sale\nFROM flowers",goal:"이름과 20% 할인한 값을 봐요.",yes:"0.8을 곱하면 20% 할인이에요. 원래 표의 값은 그대로예요."}),
    lab({n:"중복 없애기",h:"같은 줄은 하나로 합쳐요",b:`<p>SELECT 바로 뒤에 <b>DISTINCT</b>를 쓰면 똑같은 줄이 하나만 남아요. 어떤 종류가 있는지 볼 때 편해요.</p>`,
     start:"SELECT color\nFROM flowers",ans:"SELECT DISTINCT color\nFROM flowers",goal:"꽃집에 어떤 색이 있는지 한 번씩만 봐요.",yes:"빨강, 노랑, 하양, 파랑 네 가지예요."})
  ]});

/* ═════════ 2. 묶어서 세기 ═════════ */
const ORDERQ="SELECT flower_id, SUM(qty) AS total\nFROM orders WHERE qty >= 2\nGROUP BY flower_id\nHAVING SUM(qty) >= 5\nORDER BY total DESC";
const Q2=lesson({id:"group",title:"묶어서 세기",sub:"주문 장부를 묶어서 ‘얼마나’에 답해요.",
  goals:[["모두 세고 더하기",0],["GROUP BY로 묶기",1],["묶음마다 여러 계산",2],["묶음 걸러내기",3],["실행되는 순서",4]],
  steps:[
    lab({n:"모두 세기",h:"여러 줄을 숫자 하나로",b:`<p>orders는 주문 장부예요. <b>COUNT(*)</b>는 줄 수를 세고, <b>SUM(열)</b>은 더해요. 이런 함수를 <b>집계 함수</b>라고 해요.</p>`,
     start:"SELECT COUNT(*) AS cnt\nFROM orders",ans:"SELECT SUM(qty) AS total\nFROM orders",goal:"이번 주에 꽃이 모두 몇 송이 팔렸는지 구해요.",yes:"41송이예요. 12줄이 숫자 하나가 됐어요."}),
    lab({n:"묶기",h:"같은 값끼리 묶어서 세요",b:`<p><b>GROUP BY 열</b>은 값이 같은 줄끼리 묶어요. 그러면 집계 함수가 <b>묶음마다 한 번씩</b> 계산돼요.</p>`,
     start:"SELECT day, COUNT(*) AS cnt\nFROM orders\nGROUP BY day",ans:"SELECT customer_id, COUNT(*) AS cnt\nFROM orders\nGROUP BY customer_id",goal:"손님(customer_id)마다 주문을 몇 번 했는지 세요.",yes:"묶음이 5개라서 결과도 5줄이에요."}),
    lab({n:"여러 계산",h:"묶음마다 여러 가지를 구해요",b:`<p>집계 함수는 여러 개를 함께 쓸 수 있어요. <b>AVG</b>는 평균, <b>MIN</b>은 가장 작은 값, <b>MAX</b>는 가장 큰 값이에요.</p>`,
     start:"SELECT flower_id, SUM(qty) AS total\nFROM orders\nGROUP BY flower_id",ans:"SELECT flower_id, SUM(qty) AS total, MAX(qty) AS biggest\nFROM orders\nGROUP BY flower_id",goal:"꽃마다 팔린 송이와, 한 번에 가장 많이 팔린 송이를 함께 봐요.",yes:"1번 꽃은 모두 11송이, 한 번에 최대 5송이 팔렸어요."}),
    lab({n:"묶음 거르기",h:"묶은 다음에는 HAVING",b:`<p>WHERE는 <b>묶기 전의 줄</b>을, <b>HAVING</b>은 <b>묶은 다음의 묶음</b>을 걸러요. COUNT 같은 조건은 HAVING에 써야 해요.</p>`,
     start:"SELECT customer_id, COUNT(*) AS cnt\nFROM orders\nGROUP BY customer_id\nHAVING COUNT(*) >= 2",ans:"SELECT customer_id, COUNT(*) AS cnt\nFROM orders\nGROUP BY customer_id\nHAVING COUNT(*) >= 3",goal:"3번 이상 주문한 손님만 남겨요.",yes:"1번과 2번 손님이에요."}),
    {n:"실행 순서",k:"직접 해보기",h:"적는 순서와 실행 순서는 달라요",start:ORDERQ,
     b:`<p>적기는 SELECT부터지만 실행은 <b>FROM부터</b> 해요. 슬라이더를 옮겨 보세요.</p>`,
     c:S=>{ const st=S.res.stages; return ctl(`<pre>${esc(ORDERQ)}</pre><div style="height:8px"></div>`+range("실행 순서","stage",S.stage,0,st.length-1,1,`${S.stage+1}. ${st[S.stage].name}`,"FROM","ORDER BY"))+`<p>${({FROM:"먼저 표를 펼쳐요.",WHERE:"묶기 전에 2송이보다 적은 줄을 빼요.","GROUP BY":"같은 꽃끼리 묶어요. 여기서부터는 묶음이 단위예요.",HAVING:"합이 5보다 작은 묶음을 빼요.",SELECT:"구해 둔 합에 이제 total이라는 이름을 붙여요. WHERE는 이보다 먼저라 total을 쓸 수 없어요.","ORDER BY":"마지막에 순서를 정해요. total을 쓸 수 있어요."})[st[S.stage].name]}</p>`; },
     r:`데이터베이스는 결과가 같다면 더 빠른 방법으로 바꿔 실행해요.`,scene:S=>sheet(S.res.stages[S.stage])},
    lab({n:"도전",h:"앞에서 배운 것을 모두 써요",b:`<p>주초 장사가 어땠는지 알고 싶어요. 거르고, 묶고, 더하고, 줄 세우면 돼요.</p>`,
     start:"SELECT flower_id, qty\nFROM orders\nWHERE day IN ('월', '화', '수')",ans:"SELECT flower_id, SUM(qty) AS total\nFROM orders\nWHERE day IN ('월', '화', '수')\nGROUP BY flower_id\nORDER BY total DESC",goal:"월·화·수에 꽃마다 몇 송이 팔렸는지, 많은 순서로 봐요.",yes:"맞아요! 1번과 2번 꽃이 5송이로 가장 많아요."})
  ]});

/* ═════════ 3. 표 이어 붙이기 ═════════ */
const J1="SELECT o.id, c.name, c.town, o.qty FROM orders o JOIN customers c ON o.customer_id = c.id";
const Q3=lesson({id:"join",title:"표 이어 붙이기",sub:"나뉘어 있는 표를 이어서 더 큰 질문에 답해요.",
  goals:[["표를 나눠 두는 이유",0],["JOIN으로 잇기",1],["세 표 잇기",2],["짝이 없는 줄 지키기",3],["NULL과 COUNT의 함정",4]],
  steps:[
    {n:"왜 나눌까",k:"직접 해보기",h:"같은 정보는 한 번만 적어요",start:J1,hud:S=>S.mode?[["표","2개",1],["주문","12줄",0],["손님","6줄",0]]:[["표","1개",1],["줄 수","12줄",0]],
     b:`<p>주문마다 손님 이름과 동네를 적으면 <b>같은 정보가 여러 번</b> 나와요. 이사라도 가면 모두 고쳐야 해요. 그래서 손님 표를 따로 두고, 주문에는 <b>손님 번호</b>만 적어요.</p>`,
     c:S=>ctl(picks("장부를 바꿔 보세요","mode",["한 표에 모두","나눠 두기"],S.mode))+`<p>${S.mode?"가람의 동네는 손님 표에 딱 한 번 나와요. customer_id가 손님 표의 id를 가리켜요.":"‘가람, 언덕길’이 네 번이나 나와요. 노란 줄을 보세요."}</p>`,
     scene:S=>{ const r=runSQL("SELECT o.id, c.name, c.town, o.customer_id, o.qty FROM orders o JOIN customers c ON o.customer_id = c.id"), s=sheet(S.mode?r.stages[0]:runSQL(J1).stages.at(-1)); const one=runSQL(J1).rows.map((x,i)=>x[1]==="가람"?i+1:0); s.B.forEach(b=>{ const m=b.id.match(/^([oc]):(name|town|customer_id|id):(\w+)$/); if(!m) return; if(S.mode?m[1]==="c"&&m[3]==="1"||m[2]==="customer_id"&&one.includes(+m[3]):m[1]==="c"&&b.top==="가람"||m[2]==="town"&&/^1(d|$)/.test(m[3])) b.tone="sun"; }); if(!S.mode) s.B.find(b=>b.id==="t0").top="주문 장부"; return s; }},
    lab({n:"잇기",h:"번호가 같은 줄끼리 이어요",b:`<p><b>JOIN 표 ON 조건</b>으로 이어요. <b>orders o</b>처럼 짧은 별명을 붙이면 o.qty처럼 어느 표의 열인지 쉽게 적어요.</p>`,
     start:"SELECT o.id, c.name, o.qty\nFROM orders o\nJOIN customers c ON o.customer_id = c.id",ans:"SELECT o.id, f.name, o.qty\nFROM orders o\nJOIN flowers f ON o.flower_id = f.id",goal:"주문 번호, 꽃 이름, 송이 수를 봐요.",yes:"번호 대신 꽃 이름이 나와서 읽기 쉬워졌어요."}),
    lab({n:"세 표",h:"하나 더 이어요",b:`<p>JOIN은 이어서 쓸 수 있어요. 앞에서 이어진 표에 다음 표를 또 붙여요.</p>`,
     start:"SELECT c.name, o.flower_id, o.qty\nFROM orders o\nJOIN customers c ON o.customer_id = c.id",ans:"SELECT c.name, f.name, o.qty\nFROM orders o\nJOIN customers c ON o.customer_id = c.id\nJOIN flowers f ON o.flower_id = f.id",goal:"손님 이름, 꽃 이름, 송이 수를 봐요.",yes:"이제 누가 무엇을 샀는지 바로 보여요."}),
    lab({n:"짝이 없으면",h:"LEFT JOIN은 왼쪽을 모두 남겨요",b:`<p>JOIN은 <b>짝이 있는 줄만</b> 남겨요. 주문한 적 없는 손님은 사라져요. <b>LEFT JOIN</b>은 왼쪽 표를 모두 남기고, 짝이 없는 칸은 <b>NULL</b>(값 없음)로 채워요.</p>`,
     start:"SELECT c.name, o.id\nFROM customers c\nJOIN orders o ON c.id = o.customer_id",ans:"SELECT c.name, o.id\nFROM customers c\nLEFT JOIN orders o ON c.id = o.customer_id",goal:"주문이 없는 손님도 빠짐없이 봐요.",yes:"바다가 나타났어요. 주문 번호는 NULL이에요."}),
    lab({n:"세기의 함정",h:"COUNT(*)는 빈 줄도 세요",b:`<p>실행해 보면 주문이 없는 바다가 1번으로 나와요. COUNT(*)가 NULL로 채운 줄까지 셌기 때문이에요. <b>COUNT(열)</b>은 NULL을 빼고 세요.</p>`,
     start:"SELECT c.name, COUNT(*) AS cnt\nFROM customers c\nLEFT JOIN orders o ON c.id = o.customer_id\nGROUP BY c.name",ans:"SELECT c.name, COUNT(o.id) AS cnt\nFROM customers c\nLEFT JOIN orders o ON c.id = o.customer_id\nGROUP BY c.name",goal:"바다의 주문 수가 0으로 나오게 고쳐요.",yes:"바다는 0번이에요. 세고 싶은 열을 정확히 적는 게 중요해요."}),
    lab({n:"이어서 계산",h:"다른 표의 값으로 계산해요",b:`<p>꽃값은 flowers에, 송이 수는 orders에 있어요. 이으면 한 줄에 모이니까 곱할 수 있어요.</p>`,
     start:"SELECT o.id, f.price, o.qty\nFROM orders o\nJOIN flowers f ON o.flower_id = f.id",ans:"SELECT o.id, f.price * o.qty AS amount\nFROM orders o\nJOIN flowers f ON o.flower_id = f.id",goal:"주문 번호와 주문 금액(값 × 송이)을 봐요.",yes:"주문마다 얼마인지 나왔어요."})
  ]});

/* ═════════ 4. 가게 장부 파헤치기 ═════════ */
const BOOK=["flowers","customers","orders"];
const Q4=lesson({id:"shop",title:"가게 장부 파헤치기",sub:"꽃집 사장님의 질문에 SQL로 답해요.",
  goals:[["장부의 짜임새",0],["매출 순위",1],["가장 많이 쓴 손님",2],["한 번도 안 팔린 꽃",3],["조건에 따라 이름 붙이기",4]],
  steps:[
    {n:"장부 보기",k:"직접 해보기",h:"먼저 어떤 표가 있는지 봐요",start:"SELECT * FROM flowers",
     b:`<p>질문에 답하기 전에 <b>어느 표에 무엇이 있는지</b>부터 봐요. 꽃, 손님, 주문 세 표예요. orders의 customer_id와 flower_id가 나머지 표의 id를 가리켜요.</p>`,
     c:S=>ctl(picks("표를 골라 보세요","mode",BOOK,S.mode))+`<p>${["꽃 8가지의 이름, 색, 한 송이 값이에요.","손님 6명의 이름과 동네예요.","이번 주 주문 12건이에요. 누가(customer_id) 무엇을(flower_id) 몇 송이(qty) 샀는지 적혀 있어요."][S.mode]}</p>`,
     hud:S=>[["지금 보는 표",BOOK[S.mode],1],["줄 수",DB[BOOK[S.mode]].rows.length+"줄",0]],scene:S=>sheet(runSQL("SELECT * FROM "+BOOK[S.mode]).stages[0])},
    lab({n:"매출 순위",h:"어떤 꽃이 돈을 많이 벌었나요?",b:`<p>사장님: “송이 수 말고, <b>매출</b>로 따져서 1, 2, 3등이 뭐예요?” 매출은 값 × 송이를 모두 더한 거예요.</p>`,
     start:"SELECT f.name, SUM(o.qty) AS total\nFROM orders o\nJOIN flowers f ON o.flower_id = f.id\nGROUP BY f.name",ans:"SELECT f.name, SUM(f.price * o.qty) AS sales\nFROM orders o\nJOIN flowers f ON o.flower_id = f.id\nGROUP BY f.name\nORDER BY sales DESC\nLIMIT 3",goal:"꽃 이름과 매출을 큰 순서로 3줄 봐요.",yes:"장미, 튤립, 데이지예요. 송이 수로는 데이지가 1등이었는데 순위가 달라졌죠?"}),
    lab({n:"큰손 찾기",h:"가장 많이 쓴 손님은 누구인가요?",b:`<p>사장님: “감사 선물을 한 분께 드리고 싶어요.” 손님 이름과 금액이 필요하니 세 표를 모두 이어야 해요.</p>`,
     start:"SELECT c.name, f.price * o.qty AS amount\nFROM orders o\nJOIN customers c ON o.customer_id = c.id\nJOIN flowers f ON o.flower_id = f.id",ans:"SELECT c.name, SUM(f.price * o.qty) AS spent\nFROM orders o\nJOIN customers c ON o.customer_id = c.id\nJOIN flowers f ON o.flower_id = f.id\nGROUP BY c.name\nORDER BY spent DESC\nLIMIT 1",goal:"가장 많이 쓴 손님 한 명의 이름과 금액을 봐요.",yes:"가람이 33400원으로 1등이에요."}),
    lab({n:"안 팔린 꽃",h:"한 번도 안 팔린 꽃이 있나요?",b:`<p>사장님: “다음 주에는 안 들여놓으려고요.” 없는 것을 찾을 때는 <b>LEFT JOIN</b>으로 이은 다음 <b>IS NULL</b>인 줄을 골라요. NULL은 = 로 비교할 수 없어요.</p>`,
     start:"SELECT f.name, o.id\nFROM flowers f\nLEFT JOIN orders o ON o.flower_id = f.id",ans:"SELECT f.name\nFROM flowers f\nLEFT JOIN orders o ON o.flower_id = f.id\nWHERE o.id IS NULL",goal:"안 팔린 꽃의 이름만 봐요.",yes:"카네이션이에요."}),
    lab({n:"등급 나누기",h:"조건에 따라 이름표를 붙여요",b:`<p>사장님: “2만 원 넘게 쓰신 분은 단골이라고 표시해 주세요.” <b>CASE WHEN 조건 THEN 값 ELSE 값 END</b>로 조건마다 다른 값을 내요.</p>`,
     start:"SELECT c.name,\n  CASE WHEN COUNT(*) >= 3 THEN '단골' ELSE '손님' END AS grade\nFROM orders o\nJOIN customers c ON o.customer_id = c.id\nJOIN flowers f ON o.flower_id = f.id\nGROUP BY c.name",ans:"SELECT c.name,\n  CASE WHEN SUM(f.price * o.qty) > 20000 THEN '단골' ELSE '손님' END AS grade\nFROM orders o\nJOIN customers c ON o.customer_id = c.id\nJOIN flowers f ON o.flower_id = f.id\nGROUP BY c.name",goal:"쓴 금액이 20000원을 넘으면 ‘단골’, 아니면 ‘손님’으로 표시해요.",yes:"가람, 나래, 다온이 단골이에요. 두 번만 온 다온도 많이 샀네요."}),
    lab({n:"바쁜 요일",h:"어느 요일에 가장 많이 벌었나요?",b:`<p>사장님의 마지막 질문이에요. “그날은 꽃을 더 들여놓을게요.” 이번에는 거의 처음부터 적어 봐요.</p>`,
     start:"SELECT day, qty\nFROM orders",ans:"SELECT o.day, SUM(f.price * o.qty) AS sales\nFROM orders o\nJOIN flowers f ON o.flower_id = f.id\nGROUP BY o.day\nORDER BY sales DESC\nLIMIT 1",goal:"매출이 가장 큰 요일과 그 금액을 한 줄로 봐요.",yes:"금요일 29400원! 질문에 모두 답했어요."})
  ]});

startApp("sql",[Q1,Q2,Q3,Q4]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
