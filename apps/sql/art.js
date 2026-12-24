/* 일반 script로 불러온 뒤 const db = SQLX.db({꽃:{cols:['가격'],rows:[[3000]]}}, 42);
   db.run('SELECT * FROM 꽃') → {cols,rows,changed,read,error}
   db.tables로 장부를 보고 SQLX.explain(db, sql)로 변경 없이 단계를 확인해요. */
var SQLX = (() => {
"use strict";
const lower=s=>s.toLowerCase(), same=(a,b)=>lower(a)===lower(b);
const key=JSON.stringify, copy=x=>JSON.parse(key(x));
const unique=rows=>[...new Map(rows.map(r=>[key(r),r])).values()];
class SqlError extends Error{}
const fail=m=>{ throw new SqlError(m); };
const KW=new Set("SELECT DISTINCT FROM WHERE GROUP BY HAVING ORDER LIMIT OFFSET JOIN INNER LEFT OUTER ON AS AND OR NOT IN BETWEEN LIKE IS NULL CASE WHEN THEN ELSE END ASC DESC RIGHT FULL CROSS UNION ALL INTERSECT EXCEPT WITH RECURSIVE EXISTS OVER PARTITION TRUE FALSE INSERT INTO VALUES UPDATE SET DELETE CREATE ALTER DROP TABLE INDEX PRIMARY KEY NOT UNIQUE CHECK DEFAULT FOREIGN REFERENCES AUTOINCREMENT CONSTRAINT CASCADE RESTRICT ADD COLUMN RENAME TO BEGIN COMMIT ROLLBACK TRANSACTION CONFLICT DO NOTHING REPLACE ROWS RANGE UNBOUNDED PRECEDING CURRENT ROW".split(" "));
const AGG=new Set(["COUNT","SUM","AVG","MIN","MAX"]), FN={ROUND:[1,2],ABS:[1,1],COALESCE:[2,9],LENGTH:[1,1],UPPER:[1,1],LOWER:[1,1],CAST:[1,1],SUBSTR:[2,3],IFNULL:[2,2],DATE:[1,10],JULIANDAY:[1,10],RANDOM:[0,0],ROW_NUMBER:[0,0],RANK:[0,0],DENSE_RANK:[0,0],LAG:[1,3]};
function tokens(s){
  const out=[], re=/\s+|--[^\n]*|\/\*[^]*?\*\/|'((?:[^']|'')*)'|"((?:[^"]|"")*)"|(\d+(?:\.\d*)?|\.\d+)|([\p{L}_][\p{L}\p{N}_]*)|(<>|!=|<=|>=|\|\||[=<>+\-*\/%(),.;])/uy; let i=0;
  while(i<s.length){ re.lastIndex=i; const m=re.exec(s); if(!m){ if(s[i]==="'") fail("작은따옴표(')를 닫아 주세요."); fail(/[‘’“”]/.test(s[i])?"둥근 따옴표는 쓸 수 없어요. 키보드의 곧은 작은따옴표(')를 써 주세요.":`알 수 없는 글자예요: ${s[i]}`); }
    i=re.lastIndex; if(m[1]!==undefined) out.push({k:"str",v:m[1].replace(/''/g,"'")}); else if(m[2]!==undefined) out.push({k:"id",v:m[2].replace(/""/g,'"')}); else if(m[3]) out.push({k:"num",v:+m[3],f:m[3].includes("."),raw:m[3]}); else if(m[4]){ const u=m[4].toUpperCase(); out.push(KW.has(u)?{k:"kw",v:u}:{k:"id",v:m[4]}); } else if(m[5]) out.push({k:"op",v:m[5]==="!="?"<>":m[5]}); }
  return out;
}
function parse(sql){
  const ts=tokens(sql);
  if(!ts.length) fail("SQL을 적어 주세요.");
  let i=0; const pk=()=>ts[i]||{k:"end",v:""}, is=(v,n=0)=>{ const t=ts[i+n]; return !!t&&(t.k==="kw"||t.k==="op")&&t.v===v; }, eat=v=>is(v)&&(i++,true), say=t=>t.k==="end"?"끝":`‘${t.v}’`;
  const need=(v,why)=>eat(v)||fail(why||`${say(pk())} 자리에 ${v}가 와야 해요.`);
  const name=why=>{ const t=pk(); if(t.k!=="id") fail(`${why} 이름이 와야 하는데 ${say(t)}이(가) 왔어요.`); i++; return t.v; };
  const bin=(op,l,r)=>({k:"bin",op,l,r});
  const or=()=>{ let l=and(); while(eat("OR")) l=bin("OR",l,and()); return l; }, and=()=>{ let l=not(); while(eat("AND")) l=bin("AND",l,not()); return l; }, not=()=>eat("NOT")?{k:"not",e:not()}:cmp();
  const cmp=()=>{ let l=add(); for(;;){ if(eat("IS")){ const n=eat("NOT"); need("NULL","IS 뒤에는 NULL이나 NOT NULL이 와야 해요."); l={k:"isnull",e:l,n}; continue; }
      const n=is("NOT")&&(is("IN",1)||is("LIKE",1)||is("BETWEEN",1))&&eat("NOT"); if(eat("IN")){ need("(","IN 뒤에는 괄호로 값을 묶어 주세요. 예) IN ('월', '화')"); const q=queryStart()?query():null, list=q?[]:many(or); need(")","괄호를 닫아 주세요."); l={k:"in",e:l,list,n,q}; continue; }
      if(eat("LIKE")){ l={k:"like",e:l,p:add(),n}; continue; } if(eat("BETWEEN")){ const a=add(); need("AND","BETWEEN은 ‘BETWEEN 1000 AND 2000’처럼 써요."); l={k:"between",e:l,a,b:add(),n}; continue; }
      const op=["=","<>","<=",">=","<",">"].find(o=>is(o)); if(!op) return l; i++; if(is("=")) fail("같은지 비교할 때는 = 하나만 써요."); l=bin(op,l,add()); } };
  const add=()=>{ let l=mul(); for(;;){ const op=["+","-"].find(o=>is(o)); if(!op) return l; i++; l=bin(op,l,mul()); } }, mul=()=>{ let l=cat(); for(;;){ const op=["*","/","%"].find(o=>is(o)); if(!op) return l; i++; l=bin(op,l,cat()); } }, cat=()=>{ let l=una(); while(eat("||")) l=bin("||",l,una()); return l; }, una=()=>eat("-")?{k:"neg",e:una()}:eat("+")?una():prim();
  const prim=()=>{ const t=pk(); if(t.k==="num"||t.k==="str"){ i++; return {k:"lit",v:t.v,f:t.f}; } if(eat("NULL")) return {k:"lit",v:null}; if(eat("(")){ const e=queryStart()?{k:"scalar",q:query()}:or(); need(")","괄호를 닫아 주세요."); return e; }
    if(eat("CASE")){ const base=is("WHEN")?null:or(), w=[]; while(eat("WHEN")){ const c=or(); need("THEN","WHEN 조건 뒤에는 THEN이 와야 해요."); w.push([c,or()]); } if(!w.length) fail("CASE 안에는 WHEN이 하나 이상 있어야 해요."); const el=eat("ELSE")?or():null; need("END","CASE는 END로 끝나야 해요."); return {k:"case",base,w,el}; }
    if(eat("TRUE")) return {k:"lit",v:1};
    if(eat("FALSE")) return {k:"lit",v:0};
    if(eat("EXISTS")) return {k:"exists",q:paren(query)};
    if(t.k==="id"){ i++; if(eat("(")){ const n=t.v.toUpperCase(); if(!AGG.has(n)&&!FN[n]) fail(`${t.v}() 함수는 이 연습장에 없어요.`); const f={k:"fn",n,args:[],d:eat("DISTINCT")}; if(eat("*")){ if(n!=="COUNT") fail(`${n}(*)는 쓸 수 없어요. 열 이름을 넣어 주세요.`); f.star=true; } else if(!is(")")) do f.args.push(or()); while(eat(",")); if(n==="CAST"){need("AS"); f.type=typeName();} need(")","괄호를 닫아 주세요."); const [a,b]=AGG.has(n)?[1,1]:FN[n]; if(!f.star&&(f.args.length<a||f.args.length>b)) fail(`${n}() 괄호 안의 값 개수가 맞지 않아요.`); if(eat("OVER")) {
        need("(");
        f.part=eat("PARTITION") && need("BY") ? many(or):[];
        f.order=ordering();
        if(is("ROWS")||is("RANGE")){
          f.rows=eat("ROWS"); if(!f.rows) need("RANGE");
          const between=eat("BETWEEN"); need("UNBOUNDED"); need("PRECEDING");
          if(between){need("AND");need("CURRENT");need("ROW");}
        }
        need(")");
      } else if(["RANK","DENSE_RANK","LAG","ROW_NUMBER"].includes(n)) fail(n+" 뒤에 OVER가 필요해요.");
      return f; }
      if(eat(".")){ if(eat("*")) return {k:"star",t:t.v}; return {k:"col",t:t.v,n:name("점(.) 뒤에는 열")}; } return {k:"col",n:t.v}; }
    fail(t.k==="end"?"문장이 중간에 끝났어요. 뒤에 무언가 더 필요해요.":t.k==="kw"?`${t.v} 앞에 빠진 것이 있거나 쉼표가 하나 더 있어요.`:`${say(t)} 자리가 이상해요. 앞뒤를 확인해 주세요.`); };
  function many(fn){const xs=[]; do xs.push(fn()); while(eat(",")); return xs;}
  function paren(fn){need("("); const x=fn(); need(")"); return x;}
  const id=()=>name("표나 열"), names=()=>paren(()=>many(id));
  const queryStart=()=>is("WITH")||is("SELECT");
  const alias=()=>eat("AS")?(pk().k==="str"?ts[i++].v:id()):pk().k==="id"?id():null;
  function ordering(){
    if(!eat("ORDER")) return [];
    need("BY");
    return many(()=>{
      const e=or(), desc=eat("DESC");
      if(!desc) eat("ASC");
      return {e,desc};
    });
  }
  function core(){
    need("SELECT");
    const distinct=eat("DISTINCT"), items=many(()=>{
      const start=i, e=eat("*")?{k:"star"}:or();
      const txt=ts.slice(start,i).map(t=>t.raw??t.v).join("");
      return {e,txt,as:alias()};
    });
    const from=[];
    if(eat("FROM")){
      let join="FROM";
      do {
        const q=is("(")?paren(query):null, table=q?null:id(), as=alias()||table||"_sub"+from.length;
        if(from.some(f=>same(f.as,as))) fail("표 별칭을 다르게 붙여 주세요.");
        from.push({q,table,as,join,on:eat("ON")?or():null});
        if(eat(",")) join="CROSS JOIN";
        else {
          const left=eat("LEFT");
          if(left) eat("OUTER");
          const cross=eat("CROSS");
          if(left||cross||eat("INNER")) need("JOIN");
          else if(!eat("JOIN")) break;
          join=left?"LEFT JOIN":cross?"CROSS JOIN":"JOIN";
        }
      }while(true);
    }
    const where=eat("WHERE")?or():null, group=eat("GROUP")&&need("BY")?many(or):[];
    return {distinct,items,from,where,group,having:eat("HAVING")?or():null};
  }
  function query(){
    const recursive=eat("WITH")?eat("RECURSIVE"):null;
    const ctes=recursive===null?[]:many(()=>{
      const n=id(), cols=is("(")?names():null;
      need("AS"); return {n,cols,q:paren(query)};
    });
    const parts=[core()];
    while(is("UNION")||is("INTERSECT")||is("EXCEPT")){
      const op=ts[i++].v;
      parts.push({op:op==="UNION"&&eat("ALL")?"UNION ALL":op,...core()});
    }
    const order=ordering(), limit=eat("LIMIT")?or():null, offset=eat("OFFSET")?or():null;
    return {ctes,recursive,parts,order,limit,offset};
  }
  function typeName(){
    const type=id().toUpperCase();
    if(is("(")) paren(()=>many(or));
    return type;
  }
  function definition(){
    const rules=[];
    let col,type;
    if(pk().k==="id"){col=id(); type=pk().k==="id"?typeName():"";}
    while(!is(",")&&!is(")")&&pk().k!=="end"&&!is(";")){
      if(eat("CONSTRAINT")) id();
      const fields=()=>col?[col]:names();
      if(eat("PRIMARY")){
        need("KEY"); rules.push({kind:"PRIMARY KEY",cols:fields(),auto:eat("AUTOINCREMENT")});
      }else if(eat("UNIQUE")) rules.push({kind:"UNIQUE",cols:fields()});
      else if(eat("CHECK")) rules.push({kind:"CHECK",expr:paren(or)});
      else if(eat("NOT")){need("NULL");rules.push({kind:"NOT NULL",cols:[col]});}
      else if(eat("DEFAULT")) rules.push({kind:"DEFAULT",cols:[col],expr:una()});
      else if(is("FOREIGN")||is("REFERENCES")){
        if(eat("FOREIGN")) need("KEY");
        const cols=fields(); need("REFERENCES");
        const ref=id(), target=is("(")?names():null;
        let action;
        if(eat("ON")){
          need("DELETE");
          if(eat("SET")){need("NULL");action="null";}
          else if(eat("CASCADE")) action="cascade";
          else need("RESTRICT");
        }
        rules.push({kind:"FOREIGN KEY",cols,ref,target,action});
      }else if(!eat("NULL")) fail("열의 종류와 제약 조건을 확인해 주세요.");
    }
    if(!col&&!rules.length) fail("열 이름을 적어 주세요.");
    return {col,type,rules};
  }
  const assignments=()=>many(()=>{const col=id();need("=");return {col,e:or()};});
  function statement(){
    if(queryStart()) return {op:"SELECT",q:query()};
    const op=pk().v; i++;
    if(["BEGIN","ROLLBACK","COMMIT"].includes(op)){eat("TRANSACTION");return {op};}
    if(op==="CREATE"){
      const unique=eat("UNIQUE");
      if(eat("INDEX")){
        const index=id(); need("ON"); return {op,index,unique,n:id(),cols:names()};
      }
      need("TABLE");return {op,n:id(),defs:paren(()=>many(definition))};
    }
    if(op==="DROP"){need("TABLE");return {op,n:id()};}
    if(op==="ALTER"){
      need("TABLE");const n=id();
      if(eat("ADD")){eat("COLUMN");return {op,n,defs:[definition()]};}
      need("RENAME");eat("COLUMN");const col=is("TO")?null:id();need("TO");return {op,n,col,to:id()};
    }
    if(op==="INSERT"||op==="REPLACE"){
      const replace=op==="REPLACE"||eat("OR")&&need("REPLACE");
      need("INTO"); const n=id(),cols=is("(")?names():null;
      const defaults=eat("DEFAULT")&&need("VALUES");
      const values=defaults?[[]]:eat("VALUES")?many(()=>paren(()=>many(or))):null;
      const q=values?null:query();
      let conflict,set;
      if(eat("ON")){
        need("CONFLICT");conflict=is("(")?names():[];need("DO");
        if(!eat("NOTHING")){need("UPDATE");need("SET");set=assignments();}
      }
      return {op:"INSERT",n,cols,values,defaults,q,replace,conflict,set};
    }
    if(op==="UPDATE"||op==="DELETE"){
      if(op==="DELETE") need("FROM");
      const n=id(),set=op==="UPDATE"&&need("SET")?assignments():null;
      return {op,n,set,where:eat("WHERE")?or():null};
    }
    fail("SQL 명령을 확인해 주세요. 조회는 SELECT로 시작해요.");
  }
  const result=statement();eat(";");
  if(i!==ts.length) fail(say(pk())+" 앞의 쉼표나 문장 순서를 확인해 주세요.");
  return result;
}

const sub=e=>!e||typeof e!=="object"?[]:e.k==="bin"?[e.l,e.r]:e.k==="fn"?e.args:e.k==="case"?[e.base,...e.w.flat(),e.el].filter(Boolean):e.k==="in"?[e.e,...e.list]:e.k==="between"?[e.e,e.a,e.b]:e.k==="like"?[e.e,e.p]:e.e?[e.e]:[];
const hasAgg=e=>e.k==="fn"&&!e.part&&AGG.has(e.n)||sub(e).some(hasAgg), isFloat=e=>e.k==="lit"?!!e.f:e.k==="fn"?!["COUNT","LENGTH"].includes(e.n)&&(["AVG","ROUND","JULIANDAY"].includes(e.n)||e.type==="REAL"||e.args.some(isFloat)):sub(e).some(isFloat);
const cmpv=(a,b)=>a===b?0:a===null?-1:b===null?1:typeof a!==typeof b?(typeof a==="number"?-1:1):a<b?-1:1;
const indexOf=(t,n)=>{
  const i=t.cols.findIndex(c=>same(c,n));
  if(i<0) fail("‘"+n+"’ 열이 없어요. 열 이름을 확인해 주세요.");
  return i;
};
const fields=(t,as)=>t.cols.map(n=>({t:as,n}));
function lookup(e,u){
  for(;u;u=u.outer){
    const hits=[];
    u.fields.forEach((f,i)=>{
      if((!e.t||same(e.t,f.t))&&same(e.n,f.n)) hits.push(i);
    });
    if(hits.length>1) fail("‘"+e.n+"’ 열이 여러 곳에 있어요. 표 이름을 함께 적어 주세요.");
    if(hits.length) return u.values[hits[0]]??null;
    if(e.t&&u.fields.some(f=>same(e.t,f.t))) break;
  }
  fail("‘"+(e.t?e.t+".":"")+e.n+"’ 열을 찾을 수 없어요. 표와 열 이름을 확인해 주세요.");
}
function compare(a,b,order){
  for(let i=0;i<order.length;i++){
    const d=cmpv(a[i],b[i]);
    if(d) return order[i].desc?-d:d;
  }
  return 0;
}
function dateValue(n,args){
  const date=new Date(String(args[0]));
  for(const mod of args.slice(1)){
    const m=/^([+-]?\d+)\s+(day|month|year|hour|minute|second)s?$/i.exec(mod);
    if(!m) fail("날짜 계산은 '+3 days'처럼 적어 주세요.");
    const field={day:"Date",month:"Month",year:"FullYear",hour:"Hours",minute:"Minutes",second:"Seconds"}[lower(m[2])];
    date["setUTC"+field](date["getUTC"+field]()+Number(m[1]));
  }
  if(isNaN(date)) return null;
  return n==="DATE"?date.toISOString().slice(0,10):date.getTime()/86400000+2440587.5;
}
const explainers=new WeakMap();
function db(initial={},seed=1){
  let tables=copy(initial), transaction=null, indexes=new Map();
  let rng=(seed?.seed??seed)>>>0;
  const tableName=n=>Object.keys(tables).find(x=>same(x,n))||fail("‘"+n+"’ 표가 없어요.");
  const metadata=()=>({rules:[],types:[],indexes:[],seq:0});
  let schema=Object.fromEntries(Object.keys(tables).map(n=>[n,metadata()]));
  for(const [n,t] of Object.entries(tables)) schema[n].types=t.cols.map(()=>"");
  function rebuild(){
    indexes=new Map();
    for(const [n,m] of Object.entries(schema)){
      const t=tables[n];
      for(const ix of m.indexes){
        const cols=ix.cols.map(c=>indexOf(t,c)), map=new Map();
        for(const row of t.rows){
          const tuple=cols.map(i=>row[i]);
          for(let len=1;len<=cols.length;len++){
            const k=key(tuple.slice(0,len));
            if(!map.has(k)) map.set(k,[]);
            map.get(k).push(row);
          }
        }
        indexes.set(ix.name,map);
      }
    }
  }
  function execute(sql,preview){
    const steps=[], result={cols:[],rows:[],changed:0,read:0,error:null};
    const stage=(name,n,extra={})=>steps.push({name,n,...extra});
    const empty={fields:[],values:[],env:new Map()};
      const num=(v,op)=>{ if(typeof v!=="number") fail(`글자 ‘${v}’로는 ${op} 계산을 할 수 없어요.`); return v; };
      const typ=(a,b)=>{ if(a!==null&&b!==null&&typeof a!==typeof b) fail(`숫자와 글자(‘${typeof a==="string"?a:b}’)는 비교할 수 없어요. 숫자에는 따옴표를 붙이지 않아요.`); };
    function oneColumn(q,u){
      const t=select(q,u,u.env);
      if(t.cols.length!==1) fail("괄호 안의 SELECT는 열 하나만 돌려줘야 해요.");
      return t.rows.map(r=>r[0]);
    }
    // 일반 집계와 누적 창 집계는 같은 NULL 및 DISTINCT 규칙을 써요.
    function aggregate(e){
      const seen=e.d?new Set():null;
      let count=0,sum=0,best=null;
      return {
        add(u){
          const v=e.star?1:ev(e.args[0],u);
          if(v===null||seen?.has(v)) return;
          seen?.add(v);
          count++;
          if(e.n==="SUM"||e.n==="AVG") sum+=num(v,e.n);
          if(best===null||(e.n==="MIN"?cmpv(v,best)<0:cmpv(v,best)>0)) best=v;
        },
        value(){
          if(e.n==="COUNT") return count;
          if(!count) return null;
          if(e.n==="SUM") return sum;
          if(e.n==="AVG") return sum/count;
          return best;
        }
      };
    }
    function ev(e,u){
      const r=x=>ev(x,u);
      switch(e.k){
      case "scalar": return oneColumn(e.q,u)[0]??null;
      case "exists": return +!!select(e.q,u,u.env).rows.length;
    case "lit": return e.v; case "col": return lookup(e,u); case "neg": { const v=r(e.e); return v===null?null:-num(v,"-"); } case "not": { const v=r(e.e); return v===null?null:v?0:1; }
    case "isnull": return (r(e.e)===null)!==!!e.n?1:0;
    case "in": { const v=r(e.e); if(v===null) return null; const l=e.q?oneColumn(e.q,u):e.list.map(r); l.forEach(x=>typ(v,x)); return l.includes(v)?(e.n?0:1):l.includes(null)?null:e.n?1:0; }
    case "between": { const v=r(e.e), a=r(e.a), b=r(e.b); typ(v,a); typ(v,b); const lo=v===null||a===null?null:v>=a, hi=v===null||b===null?null:v<=b, t=lo===false||hi===false?false:lo===null||hi===null?null:true; return t===null?null:t!==!!e.n?1:0; }
    case "like": { const v=r(e.e), p=r(e.p); if(v===null||p===null) return null; return new RegExp("^"+String(p).replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/%/g,"[^]*").replace(/_/g,"[^]")+"$","iu").test(String(v))!==!!e.n?1:0; }
      case "case": {
        const base=e.base?r(e.base):null;
        for(const [c,v] of e.w){
          const test=r(c);
          if(e.base?base!==null&&base===test:test) return r(v);
        }
        return e.el?r(e.el):null;
      }
      case "fn": {
      if(e.part) return u.win.get(e);
      if(AGG.has(e.n)){
        if(!u.g) fail("여기서는 집계 함수를 쓸 수 없어요.");
        const acc=aggregate(e);
        u.g.forEach(acc.add);
        return acc.value();
      }
      if(e.n==="RANDOM"){
        rng=(Math.imul(1664525,rng)+1013904223)>>>0;
        return rng|0;
      }
      if(e.n==="COALESCE"||e.n==="IFNULL"){
        for(const arg of e.args){const v=r(arg);if(v!==null)return v;}
        return null;
      }
      const a=e.args.map(r);
      if(a.includes(null)) return null;
      const s=String(a[0]);
      switch(e.n){
        case "CAST":
          if(/CHAR|TEXT|CLOB/.test(e.type)) return s;
          if(/INT/.test(e.type)) return parseInt(s,10)||0;
          return parseFloat(s)||0;
        case "DATE": case "JULIANDAY": return dateValue(e.n,a);
        case "SUBSTR":{
          const chars=[...s], start=a[1]<0?chars.length+a[1]:a[1]-1;
          const end=a.length===2?chars.length:start+a[2];
          return chars.slice(Math.max(0,Math.min(start,end)),Math.max(0,Math.max(start,end))).join("");
        }
        case "ROUND":{
          const k=10**Math.max(0,a[1]??0), x=num(a[0],"ROUND");
          return Math.sign(x)*Math.round(Math.abs(x)*k+1e-9)/k;
        }
        case "ABS": return Math.abs(num(a[0],"ABS"));
        case "LENGTH": return [...s].length;
        case "UPPER": return s.toUpperCase();
        case "LOWER": return s.toLowerCase();
        default: fail(e.n+" 함수에는 OVER가 필요해요.");
      }}
    case "bin": { const a=r(e.l), o=e.op; if(o==="AND"){ if(a!==null&&!a) return 0; const b=r(e.r); return b!==null&&!b?0:a===null||b===null?null:1; } if(o==="OR"){ if(a) return 1; const b=r(e.r); return b?1:a===null||b===null?null:0; } const b=r(e.r); if(a===null||b===null) return null;
      if(o==="||") return String(a)+String(b); if("+-*/%".includes(o)){ num(a,o); num(b,o); if(o==="+") return a+b; if(o==="-") return a-b; if(o==="*") return a*b; if(!b) return null; if(o==="%") return Math.trunc(b)?Math.trunc(a)%Math.trunc(b):null; return !Number.isInteger(a)||!Number.isInteger(b)||isFloat(e.l)||isFloat(e.r)?a/b:Math.trunc(a/b); }
      typ(a,b); return ({"=":a===b,"<>":a!==b,"<":a<b,">":a>b,"<=":a<=b,">=":a>=b})[o]?1:0; } } };
    // 창 안에서만 정렬하고, 계산한 값은 원래 줄에 붙여요.
    function windowValues(e,units){
      const groups=new Map();
      for(const u of units){
        const k=key(e.part.map(p=>ev(p,u)));
        if(!groups.has(k)) groups.set(k,[]);
        groups.get(k).push({u,o:e.order.map(p=>ev(p.e,u))});
      }
      for(const rows of groups.values()){
        rows.sort((a,b)=>compare(a.o,b.o,e.order));
        const acc=AGG.has(e.n)?aggregate(e):null;
        let rank=0,dense=0,end=0,added=0;
        rows.forEach(({u,o},i)=>{
          if(i===end){
            rank=i+1; dense++;
            while(end<rows.length&&!compare(o,rows[end].o,e.order)) end++;
          }
          let v;
          if(e.n==="ROW_NUMBER") v=i+1;
          else if(e.n==="RANK") v=rank;
          else if(e.n==="DENSE_RANK") v=dense;
          else if(e.n==="LAG"){
            const j=i-(e.args[1]?ev(e.args[1],u):1);
            v=rows[j]?ev(e.args[0],rows[j].u):e.args[2]?ev(e.args[2],u):null;
          }else if(acc){
            const stop=e.rows?i+1:end;
            while(added<stop) acc.add(rows[added++].u);
            v=acc.value();
          }else fail(e.n+"에는 OVER를 쓸 수 없어요.");
          u.win.set(e,v);
        });
      }
      stage("OVER",units.length,{function:e.n});
    }
    function scan(n,f,where){
      let rows=tables[n].rows,index=null;
      const eq=new Map();
      function collect(e){
        if(e?.op==="AND"){collect(e.l);collect(e.r);}
        if(e?.op!=="=") return;
        for(const [a,b] of [[e.l,e.r],[e.r,e.l]]){
          if(a.k==="col"&&(!a.t||same(a.t,f.as))&&b.k==="lit") eq.set(lower(a.n),b.v);
        }
      }
      collect(where);
      for(const ix of schema[n].indexes){
        const tuple=[];
        for(const c of ix.cols){
          if(!eq.has(lower(c))) break;
          tuple.push(eq.get(lower(c)));
        }
        if(tuple.length){
          const found=indexes.get(ix.name).get(key(tuple))||[];
          if(found.length<=rows.length){rows=found;index=ix.name;}
        }
      }
      result.read+=rows.length;
      stage("FROM",rows.length,{table:n,index,read:rows.length});
      return {cols:tables[n].cols,rows};
    }

    function check(e,u,allowAgg=false,allowWindow=false){
      if(!e) return;
      if(e.k==="col") lookup(e,u);
      if(e.k==="star") fail("*는 SELECT 바로 뒤에 적어 주세요.");
      if(e.part){
        if(!allowWindow) fail("여기서는 창 함수를 쓸 수 없어요.");
        for(const x of [...e.part,...e.order.map(o=>o.e)]) check(x,u,allowAgg);
      }else if(e.k==="fn"&&AGG.has(e.n)){
        if(!allowAgg) fail("여기서는 집계 함수를 쓸 수 없어요.");
        allowAgg=false;
      }
      sub(e).forEach(x=>check(x,u,allowAgg,allowWindow&&!e.part));
    }
    function core(q,outer,env,order=[]){
      let fs=[], units=[{fields:fs,values:[],outer,env}];
      for(const f of q.from){
        const t=f.q?select(f.q,outer,env):env.get(lower(f.table))||
          scan(tableName(f.table),f,q.from.length===1?q.where:null);
        fs=fs.concat(fields(t,f.as));
        check(f.on,{...empty,fields:fs,outer});
        const joined=[];
        for(const u of units){
          const before=joined.length;
          const append=row=>({...u,fields:fs,values:u.values.concat(row)});
          for(const row of t.rows){
            const next=append(row);
            if(!f.on||ev(f.on,next)) joined.push(next);
            if(joined.length>200000) fail("이어지는 줄이 너무 많아요. ON 조건을 확인해 주세요.");
          }
          if(f.join==="LEFT JOIN"&&before===joined.length) joined.push(append(t.cols.map(()=>null)));
        }
        units=joined;
        if(f.join!=="FROM"||f.q||env.has(lower(f.table))) stage(f.join,units.length,{table:f.as});
      }
      const blank={fields:fs,values:[],outer,env};
      const items=q.items.flatMap(it=>{
        if(it.e.k!=="star") return [it];
        const matches=fs.filter(f=>!it.e.t||same(f.t,it.e.t));
        if(!matches.length) fail("*로 펼칠 표를 확인해 주세요.");
        return matches.map(f=>({e:{k:"col",...f}}));
      });
      const cols=items.map(it=>it.as||(it.e.k==="col"?it.e.n:it.txt));
      const aliases=new Map(items.filter(it=>it.as).map(it=>[lower(it.as),it.e]));
      function resolve(e,pos=false){
        if(pos&&e.k==="lit"&&Number.isInteger(e.v)) return items[e.v-1]?.e||fail("결과 열 번호를 확인해 주세요.");
        if(e.k==="col"&&!e.t&&aliases.has(lower(e.n))) return aliases.get(lower(e.n));
        return e;
      }
      function havingExpr(e){
        if(!e||typeof e!=="object"||e.k==="fn"||e.parts) return e;
        if(e.k==="col") return resolve(e);
        if(Array.isArray(e)) return e.map(havingExpr);
        return Object.fromEntries(Object.entries(e).map(([k,v])=>[k,havingExpr(v)]));
      }
      const group=q.group.map(e=>resolve(e,true)), having=havingExpr(q.having);
      const sort=order.map(o=>resolve(o.e,true)), all=[...items.map(it=>it.e),...sort];
      check(q.where,blank);
      group.forEach(e=>check(e,blank));
      check(having,blank,true);
      all.forEach(e=>check(e,blank,true,true));
      if(q.where){
        units=units.filter(u=>ev(q.where,u));
        stage("WHERE",units.length);
      }
      if(group.length||all.some(hasAgg)||having&&hasAgg(having)){
        const grouped=new Set(group.map(key));
        function validate(e){
          if(grouped.has(key(e))||e.k==="fn"&&!e.part&&AGG.has(e.n)) return;
          if(e.k==="col"&&!group.some(g=>g.k==="col"&&same(g.n,e.n)&&(!g.t||!e.t||same(g.t,e.t))))
            fail("‘"+e.n+"’ 열을 GROUP BY에 넣거나 집계 함수로 감싸 주세요.");
          sub(e).forEach(validate);
        }
        all.forEach(validate);
        if(having) validate(having);
        const groups=new Map();
        if(!group.length) groups.set("",units);
        else for(const u of units){
          const k=key(group.map(e=>ev(e,u)));
          if(!groups.has(k)) groups.set(k,[]);
          groups.get(k).push(u);
        }
        units=[...groups.values()].map(g=>({...g[0]||blank,g}));
        stage("GROUP BY",units.length);
      }
      if(having){
        units=units.filter(u=>ev(having,u));
        stage("HAVING",units.length);
      }
      for(const u of units) u.win=new Map();
      const windows=new Set();
      all.forEach(function visit(e){
        if(e.part) windows.add(e);
        sub(e).forEach(visit);
      });
      for(const e of windows) windowValues(e,units);
      let out=units.map(u=>{
        const values=items.map(it=>ev(it.e,u));
        const o=sort.map(e=>{
          const i=items.findIndex(it=>it.e===e);
          return i<0?ev(e,u):values[i];
        });
        return {values,o};
      });
      stage("SELECT",out.length);
      if(q.distinct){
        const seen=new Set();
        out=out.filter(x=>{const k=key(x.values);return !seen.has(k)&&seen.add(k);});
        stage("DISTINCT",out.length);
      }
      if(order.length){
        out.sort((a,b)=>compare(a.o,b.o,order));
        stage("ORDER BY",out.length);
      }
      return {cols,rows:out.map(x=>x.values)};
    }
    function combine(a,b,op){
      if(a.cols.length!==b.cols.length) fail("두 SELECT의 열 수를 맞춰 주세요.");
      for(let i=0;i<a.cols.length;i++){
        const x=a.rows.find(r=>r[i]!==null), y=b.rows.find(r=>r[i]!==null);
        if(x&&y&&typeof x[i]!==typeof y[i]) fail("두 SELECT의 열 종류를 맞춰 주세요.");
      }
      const right=new Set(b.rows.map(key));
      const rows=op==="UNION ALL"?a.rows.concat(b.rows):op==="UNION"?unique(a.rows.concat(b.rows)):
        unique(a.rows.filter(r=>right.has(key(r))===(op==="INTERSECT")));
      stage(op,rows.length);
      return {cols:a.cols,rows};
    }
    function select(q,outer,parent){
      const env=new Map(parent);
      for(const c of q.ctes){
        const name=lower(c.n), [base,step]=c.q.parts;
        const recursive=q.recursive&&step&&step.from.some(f=>f.table&&same(f.table,c.n));
        let t=recursive?core(base,outer,env):select(c.q,outer,env);
        if(c.cols){
          if(c.cols.length!==t.cols.length) fail("WITH의 열 수를 확인해 주세요.");
          t.cols=c.cols;
        }
        if(recursive){
          let delta=t;
          for(let depth=0;delta.rows.length;depth++){
            if(depth>=100||t.rows.length>10000) fail("재귀가 너무 길어요. 멈출 조건을 확인해 주세요.");
            env.set(name,delta);
            const count=t.rows.length;
            t=combine(t,core(step,outer,env),step.op);
            delta={cols:t.cols,rows:t.rows.slice(count)};
          }
        }
        env.set(name,t);
        stage("WITH",t.rows.length,{table:c.n});
      }
      const compound=q.parts.length>1;
      let t=core(q.parts[0],outer,env,compound?[]:q.order);
      for(const p of q.parts.slice(1)) t=combine(t,core(p,outer,env),p.op);
      if(compound&&q.order.length){
        const indices=q.order.map(({e})=>e.k==="lit"&&Number.isInteger(e.v)&&t.cols[e.v-1]?e.v-1:indexOf(t,e.n||""));
        const values=r=>indices.map(i=>r[i]);
        t.rows.sort((a,b)=>compare(values(a),values(b),q.order));
        stage("ORDER BY",t.rows.length);
      }
      if(q.limit||q.offset){
        const start=q.offset?ev(q.offset,empty):0, size=q.limit?ev(q.limit,empty):-1;
        if(!Number.isInteger(start)||!Number.isInteger(size)||start<0) fail("LIMIT와 OFFSET에 정수를 적어 주세요.");
        t.rows=t.rows.slice(start,size<0?undefined:start+size);
        stage("LIMIT",t.rows.length,{offset:start});
      }
      return t;
    }

    const unit=(n,row)=>({...empty,fields:fields(tables[n],n),values:row});
    const primary=m=>m.rules.find(r=>r.kind==="PRIMARY KEY");
    const tuple=(t,cols,row)=>cols.map(c=>row[indexOf(t,c)]);
    function reference(rule){
      const n=tableName(rule.ref), t=tables[n];
      const cols=rule.target||primary(schema[n])?.cols;
      if(!cols||cols.length!==rule.cols.length) fail("외래 키가 가리키는 열을 확인해 주세요.");
      cols.forEach(c=>indexOf(t,c));
      return {n,t,cols};
    }
    function validate(){
      for(const [n,m] of Object.entries(schema)){
        const t=tables[n];
        for(const r of m.rules){
          const seen=new Set(), k=r.kind;
          if(r.cols) r.cols.forEach(c=>indexOf(t,c));
          if(k==="DEFAULT") continue;
          if(k==="CHECK") check(r.expr,unit(n,[]));
          const parent=r.ref?reference(r):null;
          const allowed=parent&&new Set(parent.t.rows.map(row=>key(tuple(parent.t,parent.cols,row))));
          for(const row of t.rows){
            if(k==="CHECK"){
              const ok=ev(r.expr,unit(n,row));
              if(ok!==null&&!ok) fail(n+" 표의 CHECK 조건에 맞지 않아요.");
              continue;
            }
            const values=tuple(t,r.cols,row);
            if(values.includes(null)){
              if(k==="NOT NULL"||k==="PRIMARY KEY") fail(r.cols.join(", ")+" 열은 비워 둘 수 없어요 ("+k+").");
              continue;
            }
            const v=key(values);
            if(parent){
              if(!allowed.has(v)) fail("외래 키(FOREIGN KEY)가 가리키는 줄이 "+parent.n+" 표에 없어요.");
            }else if(k==="PRIMARY KEY"||k==="UNIQUE"){
              if(seen.has(v)) fail(r.cols.join(", ")+" 값이 겹쳐요 ("+k+").");
              seen.add(v);
            }
          }
        }
      }
    }
    function remove(n,doomed){
      const t=tables[n];
      t.rows=t.rows.filter(row=>!doomed.has(row));
      for(const [child,m] of Object.entries(schema)){
        for(const r of m.rules){
          if(!r.action||!same(r.ref,n)) continue;
          const {cols}=reference(r), ct=tables[child];
          const gone=new Set([...doomed].map(row=>key(tuple(t,cols,row))));
          const affected=ct.rows.filter(row=>{
            const values=tuple(ct,r.cols,row);
            return !values.includes(null)&&gone.has(key(values));
          });
          if(!affected.length) continue;
          if(r.action==="cascade") remove(child,new Set(affected));
          else for(const row of affected) for(const c of r.cols) row[indexOf(ct,c)]=null;
        }
      }
    }
    function unused(n){
      if(Object.keys(tables).some(x=>same(x,n))) fail("‘"+n+"’ 표가 이미 있어요.");
    }
    function put(n,t,m){
      Object.defineProperty(tables,n,{value:t,enumerable:true,configurable:true});
      Object.defineProperty(schema,n,{value:m,enumerable:true,configurable:true});
    }
    function write(s){
      if(s.op==="CREATE"&&s.defs){
        unused(s.n); put(s.n,{cols:[],rows:[]},metadata());
      }
      const n=tableName(s.n), t=tables[n], m=schema[n];
      if(s.defs){
        for(const d of s.defs){
          if(d.col){
            if(t.cols.some(c=>same(c,d.col))) fail("열 이름이 겹쳐요.");
            t.cols.push(d.col); m.types.push(d.type);
            const def=d.rules.find(r=>r.kind==="DEFAULT");
            for(const row of t.rows) row.push(def?ev(def.expr,empty):null);
          }
          m.rules.push(...d.rules);
        }
        if(!t.cols.length||m.rules.filter(r=>r.kind==="PRIMARY KEY").length>1) fail("표의 열과 기본 키를 확인해 주세요.");
        return;
      }
      if(s.index){
        if([...indexes.keys()].some(x=>same(x,s.index))) fail("같은 이름의 색인이 있어요.");
        s.cols.forEach(c=>indexOf(t,c));
        m.indexes.push({name:s.index,cols:s.cols});
        if(s.unique) m.rules.push({kind:"UNIQUE",cols:s.cols});
        result.read=t.rows.length;
        return;
      }
      if(s.op==="DROP"){delete tables[n];delete schema[n];return;}
      if(s.op==="ALTER"){
        if(s.col){
          if(t.cols.some(c=>same(c,s.to))) fail("같은 이름의 열이 있어요.");
          t.cols[indexOf(t,s.col)]=s.to;
          const rename=c=>same(c,s.col)?s.to:c;
          function visit(e){
            if(e.k==="col") e.n=rename(e.n);
            sub(e).forEach(visit);
          }
          for(const r of [...m.rules,...m.indexes]){
            if(r.cols) r.cols=r.cols.map(rename);
            if(r.expr) visit(r.expr);
          }
          for(const meta of Object.values(schema)) for(const r of meta.rules)
            if(r.ref&&same(r.ref,n)&&r.target) r.target=r.target.map(rename);
        }else{
          unused(s.to);
          delete tables[n];delete schema[n];put(s.to,t,m);
          for(const meta of Object.values(schema)) for(const r of meta.rules)
            if(r.ref&&same(r.ref,n)) r.ref=s.to;
        }
        return;
      }
      function update(row,excluded){
        const u=unit(n,row);
        if(excluded) u.outer={...empty,fields:fields(t,"excluded"),values:excluded};
        const next=row.slice();
        for(const a of s.set) next[indexOf(t,a.col)]=ev(a.e,u);
        return next;
      }
      if(s.op==="INSERT"){
        const rows=s.q?select(s.q,null,empty.env).rows:s.values.map(list=>list.map(e=>ev(e,empty)));
        const cols=s.cols||t.cols, indices=cols.map(c=>indexOf(t,c));
        if(new Set(indices).size!==indices.length) fail("같은 열을 두 번 적었어요.");
        const pk=primary(m), id=pk?.cols.length===1?indexOf(t,pk.cols[0]):-1;
        const auto=id>=0&&m.types[id]==="INTEGER";
        if(auto) m.seq=t.rows.reduce((v,row)=>Math.max(v,Number(row[id])||0),pk.auto?m.seq:0);
        for(const values of rows){
          if(values.length!==cols.length&&!(s.defaults&&!values.length)) fail("넣을 값의 수와 열 수가 달라요.");
          const row=t.cols.map(()=>null);
          for(const r of m.rules) if(r.kind==="DEFAULT") row[indexOf(t,r.cols[0])]=ev(r.expr,empty);
          values.forEach((v,i)=>row[indices[i]]=v);
          if(auto){
            if(row[id]===null) row[id]=++m.seq;
            else m.seq=Math.max(m.seq,Number(row[id])||0);
          }
          let hit=-1;
          if(s.conflict||s.replace){
            for(const r of m.rules){
              if(!["PRIMARY KEY","UNIQUE"].includes(r.kind)) continue;
              if(s.conflict?.length&&key(s.conflict.map(lower))!==key(r.cols.map(lower))) continue;
              const v=tuple(t,r.cols,row);
              if(v.includes(null)) continue;
              hit=t.rows.findIndex(x=>key(tuple(t,r.cols,x))===key(v));
              if(hit>=0) break;
            }
          }
          if(hit<0) t.rows.push(row);
          else if(s.replace) t.rows[hit]=row;
          else if(s.set) t.rows[hit]=update(t.rows[hit],row);
          else continue;
          result.changed++;
        }
      }else{
        const blank=unit(n,[]);
        check(s.where,blank);
        for(const a of s.set||[]){
          indexOf(t,a.col);
          check(a.e,blank);
        }
        const rows=scan(n,{as:n},s.where).rows;
        const matches=new Set(rows.filter(row=>!s.where||ev(s.where,unit(n,row))));
        result.changed=matches.size;
        if(s.set) t.rows=t.rows.map(row=>matches.has(row)?update(row):row);
        else remove(n,matches);
      }
    }
    // 쓰기 문장은 복사본에서 검증한 뒤에만 반영해요.
    const before={tables,schema,transaction,indexes,rng};
    function restore(){({tables,schema,transaction,indexes,rng}=before);}
    try{
      const s=parse(sql);
      if(s.op==="SELECT") Object.assign(result,select(s.q,null,empty.env));
      else{
        if(s.op==="BEGIN"){
          if(transaction) fail("이미 트랜잭션이 진행 중이에요.");
          transaction={tables,schema,indexes};
        }else if(s.op==="COMMIT"||s.op==="ROLLBACK"){
          if(!transaction) fail("먼저 BEGIN으로 트랜잭션을 시작해 주세요.");
          if(s.op==="ROLLBACK") ({tables,schema,indexes}=transaction);
          transaction=null;
        }else{
          tables=copy(tables);schema=copy(schema);
          write(s);validate();rebuild();
        }
        stage(s.op,result.changed,{table:s.n});
      }
    }catch(err){
      restore();result.changed=0;
      result.error=err instanceof SqlError?err.message:"SQL을 처리할 수 없어요. 식과 열 이름을 확인해 주세요.";
      stage("ERROR",0,{error:result.error});
    }
    if(preview){restore();return steps;}
    return result;
  }
  const api={get tables(){return tables;},run:sql=>execute(sql,false)};
  explainers.set(api,sql=>execute(sql,true));
  return api;
}
return {db,explain:(db,sql)=>explainers.get(db)(sql)};
})();
