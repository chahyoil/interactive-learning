"use strict";

// 종이 묶음과 탭이 달린 폴더
ART.terminal1Folder=(w,d,h,o)=>{
  const m=MAT[o.m], tab=o.folder?12:0;
  let s=cube(0,0,0,w,d,6,m);
  if(tab) s+=cube(4,2,6,w*.42,9,h-6,m);
  s+=cube(5,12,6,w-10,d-18,h-tab-9,MAT.white);
  s+=cube(0,10,h-tab-4,w,d-10,4,m);
  return s+word(o.label,"T",w/2,d/2+5,h-tab,Math.min(18,180/Math.max(1,[...o.label].length)),"#172944",true);
};
SIZE.terminal1Folder=[148,84,32];

const [ASKHELP,GLOB,VIEWER]=(()=>{
  const home="/home/me", move=KEEP["move"], files=KEEP["files"], seed=files.enter;
  let uid=0;
  const F=text=>({u:"b"+(++uid),text,mode:0o644,owner:"me"});
  const D=kids=>({u:"b"+(++uid),d:1,kids:Object.assign(Object.create(null),kids),mode:0o755,owner:"me"});
  const menu="크림빵 2500원\n소금빵 2000원\n식빵 4000원\n";
  const diary=["반죽을 치댔다","오븐을 켰다","식빵이 부풀었다","첫 주문이 왔다","소금빵을 구웠다","크림빵이 다 팔렸다","두 번째 주문이 왔다","식빵을 포장했다","가게 문을 닫았다"].join("\n")+"\n";
  function bakery(id,i){
    if(id==="move") return {kitchen:D({"menu.txt":F(menu)}),orders:D({})};
    if(id==="files") return i===6?{orders:D({"a.txt":F("식빵\n"),"b.txt":F("크림빵\n")})}:{"menu.txt":F(menu),"new.txt":F(menu.replace("2000","2200"))};
    if(id==="glob") return Object.fromEntries(["a","b","c","10",""].map((v,j)=>["order"+v+".txt",F(["식빵","소금빵","크림빵","식빵","단팥빵"][j]+"\n")]).concat([["menu.txt",F(menu)]]));
    if(id==="help") return {"menu.txt":F(menu),"new menu.txt":F("밤빵 3000원\n"),".orders":F("식빵\n"),"orders.txt":F("식빵 1\n")};
    return {"diary.txt":F(diary),"menu.txt":F(menu),"new.txt":F(menu.replace("2000","2200")),"orders.txt":F("식빵 1\n")};
  }
  const MAN={
    ls:["[옵션] [폴더]","목록 보기 · -l 자세히 · -a 숨은 이름까지"],
    cat:["파일","내용 보기 · -n 줄 번호"],wc:["[옵션] 파일","-l 줄바꿈 · -w 낱말 · -c 바이트"],
    less:["파일","한 화면씩 읽기 · Space 다음 · b 이전 · /검색어 · q 닫기"],
    diff:["파일1 파일2","다른 줄 보기 · < 앞 파일 · > 뒤 파일"],
    file:["파일","내용으로 종류 알아보기"],which:["명령","실행 파일 위치 찾기"],
    man:["명령","사용법 읽기"],rm:["-i 파일","지우기 전에 묻기 · 휴지통이 없어요"],
    tail:["-f 파일","끝에 붙는 줄 지켜보기"],cp:["[-r] 원본 사본","복사하기 · -r 폴더째"],
    mv:["원본 대상","옮기기 · 같은 이름의 파일은 덮어써요"]
  };
  const paths=new Set("ls cat wc less diff file which man rm tail cp mv head mkdir touch grep find sort uniq cut chmod whoami bash pwd echo rmdir clear ps kill pkill".split(" "));
  const quote=v=>"'"+v.replaceAll("'","'\\''")+"'";
  // 따옴표 안의 무늬는 건드리지 않고 나머지 *와 ? 처리는 기존 셸에 맡겨요.
  function expand(sh,line){
    let budget=256;
    function word(w){
      if(--budget<0) throw Error("한 번에 펼칠 이름을 줄여 주세요.");
      const b=w.match(/\{([^{}]*,[^{}]*)\}/);
      if(b) return b[1].split(",").map(v=>word(w.slice(0,b.index)+v+w.slice(b.index+b[0].length))).join(" ");
      if(!/\[[^\]]+\]/.test(w)) return w;
      const at=w.lastIndexOf("/")+1, dir=w.slice(0,at), leaf=w.slice(at);
      const node=sh.get(dir.replace(/^~\//,home+"/")||".");
      if(!node?.d) return w;
      const re=new RegExp("^"+leaf.match(/\[[^\]]+\]|./gu).map(c=>c.length>1&&c[0]==="["?c.replace(/^\[!/,"[^"):c==="*" ? ".*":c==="?"?".":c.replace(/[.*+?^$(){}|[\]\\]/g,"\\$&")).join("")+"$","u");
      return sh.names(node).filter(k=>(k[0]!=="."||leaf[0]===".")&&re.test(k)).map(k=>quote(dir.replace(/^~\//,home+"/")+k)).join(" ")||w;
    }
    return line.replace(/(?:'[^']*'|"(?:\\.|[^"\\])*"|\\.|[^\s'"\\|;&<>])+/g,w=>/['"\\]/.test(w)?w:word(w));
  }
  const rows=t=>t?t.replace(/\n$/,"").split("\n"):[];
  // 가장 긴 공통 부분을 따라 바뀐 줄의 범위를 묶어요.
  function diff(left,right){
    const a=rows(left),b=rows(right),m=a.length,n=b.length;
    if((m+1)*(n+1)>500000) throw Error("더 짧은 파일로 견줘 보세요.");
    const t=seq(m+1,()=>new Uint32Array(n+1));
    for(let i=m-1;i>=0;i--) for(let j=n-1;j>=0;j--)
      t[i][j]=a[i]===b[j]?1+t[i+1][j+1]:Math.max(t[i+1][j],t[i][j+1]);
    const out=[],span=(x,y)=>x===y?x:x+1===y?y:(x+1)+","+y;
    let i=0,j=0;
    while(i<m||j<n){
      if(a[i]===b[j]){i++;j++;continue;}
      const x=i,y=j;
      while(a[i]!==b[j]){
        if(i<m&&(j===n||t[i+1][j]>=t[i][j+1])) i++; else j++;
      }
      out.push(span(x,i)+(x===i?"a":y===j?"d":"c")+span(y,j),...a.slice(x,i).map(v=>"< "+v));
      if(x<i&&y<j) out.push("---");
      out.push(...b.slice(y,j).map(v=>"> "+v));
    }
    return out.join("\n");
  }
  function extend(sh){
    const run=sh.run;
    sh.run=raw=>{
      const mode=sh.mode;
      sh.looked=null;
      sh.last={line:raw,stages:[],touch:new Map(),out:"",err:false};
      const last=sh.last;
      function result(t="",err=false){
        sh.code=err?1:0;
        last.err=err; last.out=err?"":t;
        if(last.stages.length) last.stages[0].out=rows(last.out);
        if(!mode) sh.hist.push(raw);
        return {log:t?[{c:err?"err":"out",t}]:[],wiped:false};
      }
      function native(line){
        const r=run(line);
        sh.hist[sh.hist.length-1]=raw; sh.last.line=raw;
        return r;
      }
      try{
        if(raw==="Ctrl+C"){sh.mode=null;return result("^C");}
        if(mode?.kind==="rm"){
          sh.mode=null;
          if(!/^y(es)?$/i.test(raw)) return result("그대로 두었어요.");
          const r=run("rm -- "+quote(mode.path)); sh.hist.pop(); return r;
        }
        if(mode?.kind==="tail"){
          if(raw!=="주문 추가") return result("Ctrl+C로 마쳐요.");
          const line=["크림빵 2","소금빵 3"][mode.count++%2];
          mode.node.text+=line+"\n"; return result(line);
        }
        function page(p,key){
          if(key==="q"){sh.mode=null;return result("책을 덮었어요.");}
          const a=rows(p.node.text);
          if(key.startsWith("/")||key==="n"){
            const find=key==="n"?p.find:key.slice(1);
            if(!find) return result("/ 뒤에 찾을 말을 적어요.",true);
            p.find=find;
            const hit=a.findIndex((v,i)=>i>p.pos&&v.includes(find));
            if(hit<0) return result("뒤에 더 없어요.",true);
            p.pos=hit;
          } else if(key==="b") p.pos=Math.max(0,p.pos-3);
          else if(key&&p.pos+3<a.length) p.pos+=3;
          return result(a.slice(p.pos,p.pos+3).join("\n")+"\n"+(a.length?p.pos+1:0)+" / "+a.length+" · q 닫기");
        }
        if(mode) return page(mode,raw);
        const line=expand(sh,raw);
        if(/[|;&<>]/.test(line)) return native(line);
        const [cmd,...args]=line.trim().split(/\s+/);
        const manual=cmd==="man"?args[0]:args.includes("--help")?cmd:null;
        if(manual&&Object.hasOwn(MAN,manual)){
          const [usage,desc]=MAN[manual];
          return result((cmd==="man"?"달빛 빵집 설명서\n":"")+manual+" "+usage+"\n"+desc);
        }
        if(cmd==="help") return result([...paths,"cd","history","help"].join(" "));
        if(cmd==="which") return paths.has(args[0])?result("/usr/bin/"+args[0]):result("실행 파일을 찾지 못했어요.",true);
        if(!["diff","less","file"].includes(cmd)&&!(cmd==="tail"&&args[0]==="-f")&&!(cmd==="rm"&&args[0]==="-i"))
          return native(line.replace(/^wc\s+--(lines|words|bytes)\b/,(_,v)=>"wc -"+({lines:"l",words:"w",bytes:"c"})[v]));
        // 기존 셸의 인자 분리와 파일 이름 펼치기를 그대로 이용해요.
        const parsed=run("echo "+line.slice(cmd.length));
        const argv=sh.last.stages[0]?.argv.slice(1)||[];
        sh.hist.pop(); sh.ran.pop(); sh.last=last;
        if(parsed.log.some(l=>l.c==="err")) return result(parsed.log[0].t,true);
        last.stages=[{argv:[cmd,...argv],src:[],out:[]}];
        const names=["rm","tail"].includes(cmd)?argv.slice(1):argv;
        if(!names.length||cmd==="diff"&&names.length!==2||!["diff","file"].includes(cmd)&&names.length!==1)
          return result("사용법 · "+cmd+" "+MAN[cmd][0],true);
        const nodes=names.map(k=>{
          const n=sh.get(k);
          if(!n) throw Error(k+": No such file or directory");
          if(n.d&&cmd!=="file") throw Error(k+": Is a directory");
          if(!(n.mode&0o400)&&cmd!=="rm") throw Error(k+": Permission denied");
          if(!n.d) last.stages[0].src.push({name:k,lines:rows(n.text)});
          last.touch.set(sh.abs(k),"읽었어요"); return n;
        });
        const node=nodes[0];
        if(cmd==="file") return result(nodes.map((v,i)=>names[i]+": "+(v.d?"directory":!v.text?"empty":/[^\x00-\x7f]/.test(v.text)?"UTF-8 Unicode text":"ASCII text")).join("\n"));
        if(cmd==="diff"){
          const s=diff(node.text,nodes[1].text),r=result(s); sh.code=s?1:0; return r;
        }
        sh.mode={kind:cmd,node,path:names[0],pos:0,count:0};
        if(cmd==="rm") return result(names[0]+" 지울까요? (y/n) 휴지통이 없어요");
        if(cmd==="tail") return result(rows(node.text).slice(-10).join("\n"));
        return page(sh.mode,"");
      }catch(e){return result(e.message,true);}
    };
  }

  function start(s,id){
    const tmp={step:0}; seed(tmp);
    const sh=tmp.sh;
    sh.get(home).kids=D(bakery(id,s.step)).kids;
    Object.assign(s,{sh,log:[],ok:false,historyIndex:0});
    extend(sh); sh.extended=true;
  }
  function run(s,v){
    if(!v.trim()&&!s.sh.mode) return;
    const sh=s.sh,p=sh.mode?":":sh.tilde(sh.cwd)+" $",r=sh.run(v.trim()||"Space");
    s.historyIndex=0;
    s.log=r.wiped?[]:[...s.log,{c:"cmd",t:v,p},...r.log].slice(-30);
  }
  document.addEventListener("keydown",e=>{
    if(!e.target.matches?.(".term input")||!S?.sh||!S.sh.extended||e.isComposing) return;
    const sh=S.sh,input=e.target;
    if(e.key==="Tab"&&!e.shiftKey&&input.value){
      const tail=input.value.split(/\s/).at(-1),i=tail.lastIndexOf("/")+1;
      const dir=sh.get(tail.slice(0,i).replace(/^~\//,home+"/")||".");
      if(!dir?.d) return;
      const hits=sh.names(dir).filter(k=>k.startsWith(tail.slice(i)));
      if(hits.length!==1) return;
      e.preventDefault();
      input.value=input.value.slice(0,input.value.length-tail.length+i)+hits[0].replaceAll(" ","\\ ")+(dir.kids[hits[0]].d?"/":" ");
    }else if(["ArrowUp","ArrowDown"].includes(e.key)&&!sh.mode){
      e.preventDefault(); e.stopImmediatePropagation();
      S.historyIndex=Math.max(0,Math.min(sh.hist.length,S.historyIndex+(e.key==="ArrowUp"?1:-1)));
      input.value=sh.hist[sh.hist.length-S.historyIndex]||"";
    }else if(e.ctrlKey&&e.key.toLowerCase()==="c"&&sh.mode||
      sh.mode?.kind==="less"&&!input.value&&[" ","b","q","n"].includes(e.key)){
      e.preventDefault(); input.value=e.ctrlKey?"Ctrl+C":e.key; input.form.requestSubmit();
    }
  },true);

  const marked=sh=>{
    const a=sh.last?.stages[0]?.argv||[];
    return new Set([...a.slice(1).filter(v=>sh.get(v)).map(v=>sh.abs(v)),...sh.last?.touch.keys()||[],...(sh.mode?[sh.abs(sh.mode.path)]:[])]);
  };
  function scene(s,id,icon){
    const sh=s.sh,dir=sh.get("."),marks=marked(sh),B=[],L=[],W=[];
    const list=sh.names(dir).filter(k=>!k.startsWith(".")||sh.known.has(sh.abs(k))||marks.has(sh.abs(k)));
    const cols=Math.min(["diff","/주문","-la","?","[abc]","ls"].includes(icon)?2:3,Math.max(1,list.length)),depth=Math.max(1,Math.ceil(list.length/cols))*130+40;
    const parents=[];
    for(let p=sh.cwd;p!=="/"&&parents.length<3;){
      p=sh.split(p)[0];
      parents.push(p);
    }
    parents.forEach((p,i)=>B.push(part("bar","parent"+i,-(i+1)*12,45+(i+1)*12,
      {w:cols*170+25,d:depth,h:14,z:-14*(i+1),m:i%2?"navy":"steel"})));
    const base=part("pad","base",0,45,{w:cols*170+25,d:depth,h:24,m:"sun",text:sh.tilde(sh.cwd)+" · 지금 여기"});
    B.push(base);
    list.forEach((k,i)=>{
      const n=dir.kids[k],on=marks.has(sh.abs(k));
      B.push(part("terminal1Folder","file"+n.u,(i%cols-(cols-1)/2)*170,45-depth/2+80+130*Math.floor(i/cols),
        {z:24,folder:n.d,label:k,m:on?"sun":n.d?"teal":"steel",h:n.d?56:on?46:28,delay:i*30}));
    });
    const a=sh.last?.stages[0]?.argv,mode=sh.mode;
    const y=-depth/2-65, label=mode?.kind==="less"?(mode.pos+1)+"번째 줄":mode?.kind==="tail"?"주문 대기":mode?"확인 중":sh.last?.err?"오류":id==="glob"&&a?marks.size+"개":sh.last?.line.split(" ")[0].slice(0,10)||icon;
    const flip=["which","diff","echo","?","tail","mv"].includes(icon)?-1:1;
    const screen=part("monitor","screen",-115*flip,y,{text:mode?.kind==="tail"?rows(mode.node.text).length+"줄":label,fs:16});
    const art=icon==="wc"?"bar":["tail","Ctrl+C"].includes(icon)?"clock":icon==="which"?"server":icon==="오류"?"breaker":id==="glob"||icon==="cp"?"drawers":"doc";
    const tool=part(art,"tool",90*flip,y,
      {m:sh.last?.err?"bad":"acc",open:marks.size?0:-1,r:2,c:2,...(icon==="wc"?{h:24+Math.min(100,Number.parseInt(sh.last?.out)||0)}:{})});
    B.push(screen,tool); W.push(link(tool,screen,{flow:sh.last&&!sh.last.err?go2():null}));
    L.push(above(tool,icon==="wc"&&sh.last?.out?sh.last.out.split(/\s/)[0]:icon));
    return {B,L,W};
  }
  const hud=s=>[["지금 위치",esc(s.sh.tilde(s.sh.cwd)),1],["고른 항목",marked(s.sh).size+"개",0],["상태",s.sh.mode?.kind||(s.sh.last?.err?"다시 시도":"입력 대기"),1]];
  function lab(id,[n,h,icon,b,buttons,hint]){
    return {n,h,k:"직접 해보기",b:"<p>"+b+"</p>",hud,scene:s=>scene(s,id,icon),
      c:s=>{
        const m=s.sh.mode?.kind;
        const keys=m==="rm"?["n","y"]:m==="tail"?["주문 추가","Ctrl+C"]:m==="less"?["Space","b","/주문","n","q"]:buttons;
        return term(s.log,"run",m?":":s.sh.tilde(s.sh.cwd)+" $").replace('class="log"','class="log" style="max-height:108px"')+
          ctl(chips(m?"이어서 해 보기":"눌러서 실행하기","run",keys))+"<p>"+(m==="rm"?"휴지통이 없어요. n은 취소, y는 삭제예요.":hint)+"</p>";
      }};
  }
  function append(l,data){
    const n=l.steps.length,enter=l.enter,old=l.acts.run;
    more(l,{goals:data.map((d,i)=>[d[1],i]),steps:data.map(d=>lab(l.id,d))});
    l.enter=s=>{if(s.step<n){enter(s);extend(s.sh);}else start(s,l.id);};
    l.acts.run=(s,v)=>s.step<n?old(s,v):run(s,v);
  }
  append(move,[
    ["입력 지름길","집으로 가는 길을 줄여요","Tab","집 주소를 줄인 <b>~</b>로 출발해요. 아래 칸에 cd ~/ki까지 쓰고 Tab을 눌러 이름을 채운 뒤 Enter를 쳐요.",["cd ~/kitchen","pwd","cd ~"],"pwd를 실행한 뒤 입력 칸에서 ↑를 누르면 지난 명령이 돌아와요. ↓는 반대예요."]
  ]);
  append(files,[
    ["폴더 복사","주문 폴더를 통째로 복사해요","cp","서류철을 한 벌 더 만들어요. 폴더는 <b>cp -r</b>로 안쪽까지 복사해요. 먼저 -r 없이 해 볼까요?",["cp orders copy","cp -r orders copy","ls copy"],"복사 뒤 ls copy로 주문 두 건이 들어갔는지 봐요."],
    ["덮어쓰기","기존 메뉴가 사라질 수 있어요","mv","두 메뉴를 읽고 <b>mv</b>로 새 메뉴를 옮겨요. 같은 이름이면 덮어써요. <b>rm -i</b>는 지우기 전에 물어요. 휴지통이 없어요.",["cat menu.txt new.txt","mv new.txt menu.txt","cat menu.txt","rm -i menu.txt"],"옮긴 뒤 소금빵 값을 확인하고 삭제 질문에는 n으로 답해 봐요."]
  ]);
  function lesson(id,title,sub,data){
    return {id,title,sub,key:data.map(d=>d[2]).join(" "),legend:SIM+" 내 컴퓨터의 파일은 바뀌지 않아요.",init:()=>({step:0}),
      enter:s=>start(s,id),acts:{run},hud,goals:[0,2,4,6].map(i=>[data[i][1],i]),steps:data.map(d=>lab(id,d))};
  }
  return [
    lesson("help","모를 때 물어보기","명령 이름 하나로 사용법을 찾아봐요.",[
      ["설명서","명령의 설명서를 펼쳐요","man","빵집 조리법 책처럼 명령에도 <b>설명서</b>가 있어요. man 뒤에 명령 이름을 붙여요.",["man ls","man cat","man wc"],"여기서는 설명을 줄여 보여 줘요. 실제 설명서 창은 보통 q로 닫아요."],
      ["짧은 도움말","필요한 옵션만 빨리 찾아요","--help","명령 뒤에 <b>--help</b>를 붙여 보세요. wc로 바이트를 셀 때 쓸 글자를 찾아봐요.",["wc --help","wc -c menu.txt","ls --help"],"도움말에서 -c를 찾았나요? 명령에 따라 --help가 없을 수도 있어요."],
      ["옵션 모양","짧은 옵션 둘을 붙여요","-la","주문에 붙이는 요청처럼 <b>옵션</b>은 동작을 바꿔요. -l은 짧은 꼴, --long은 긴 꼴의 예예요. 뜻은 명령마다 달라요.",["ls -l","ls -l -a","ls -la"],"ls -la는 자세히 보기에 숨은 이름까지 더해요. ls의 -l을 --long으로 바꿔 쓸 수는 없어요."],
      ["명령 위치","어느 파일을 실행할까요?","which","빵집에서 도구를 찾듯 <b>which</b>로 실행 파일의 주소를 찾아요.",["which ls","which wc","which lss"],"여기선 /usr/bin에 도구를 뒀어요. 컴퓨터에 따라 주소가 달라져요."],
      ["오류 읽기","무엇을 못 찾았을까요?","오류","빨간 글에서 <b>못 찾은 대상</b>을 짚어 봐요. 명령 이름과 메뉴 이름을 하나씩 틀려 볼게요.",["catt menu.txt","cat men.txt","cat menu.txt"],"command not found면 명령을, No such file이면 파일 이름과 위치를 살펴봐요."],
      ["띄어쓰기","이름 하나를 한 쌍으로 감싸요","따옴표","new menu.txt는 한 파일이에요. <b>따옴표</b> 없이 쓰면 셸이 빈칸에서 이름을 나눠요.",["cat new menu.txt",'cat "new menu.txt"'],"밤빵이 나오면 칸이 든 이름을 한 덩어리로 잘 건넸어요."],
      ["중단하기","기다리는 명령을 멈춰요","Ctrl+C","벨을 눌러 일을 멈춰 달라고 해요. tail -f로 새 주문을 기다리다가 입력 칸에서 <b>Ctrl+C</b>를 눌러요.",["tail -f orders.txt"],"^C 뒤에 $가 돌아오면 다시 명령할 수 있어요. 중단해도 이미 한 일은 남아요."]
    ]),
    lesson("glob","별표로 한꺼번에","주문 파일 이름에 맞는 무늬를 만들어 봐요.",[
      ["별표","길이가 달라도 함께 골라요","*","이름을 거르는 체를 만들어요. <b>*</b> 자리에는 글자가 몇 개든 들어가요. 하나도 없어도 돼요.",["ls order*.txt","ls *.txt","ls m*"],"노란 묶음을 세어 봐요. order*.txt에는 order.txt도 들어가요."],
      ["물음표","한 자리만 비워요","?","<b>?</b> 하나는 딱 한 글자예요. order 뒤에 한 글자가 붙은 파일이 몇 개인지 먼저 짐작해 봐요.",["ls order?.txt","ls order??.txt"],"10은 두 글자예요. 물음표가 두 개일 때 골라져요."],
      ["대괄호","정해 둔 글자만 받아요","[abc]","<b>[abc]</b>는 a, b, c 중 한 글자예요. b를 빼면 어느 주문이 빠질까요?",["ls order[abc].txt","ls order[ac].txt"],"괄호 안을 늘려도 이름에서 차지하는 자리는 한 칸이에요."],
      ["중괄호","이름 여러 개를 만들어요","{a,b}","<b>중괄호</b>에 쉼표로 후보를 적어요. 셸이 앞뒤 글자에 후보를 하나씩 붙여요.",["echo order{a,10}.txt","echo order{a,z}.txt"],"Bash는 실제 파일이 없는 z도 펼쳐요. 노란색은 실제로 있는 항목이에요."],
      ["먼저 펼치기","명령이 받을 이름을 봐요","echo","<b>셸</b>이 먼저 무늬를 이름으로 바꿔요. echo로 어떤 이름이 넘어가는지 봐요.",["echo order?.txt","echo 'order?.txt'"],"따옴표로 감싸면 무늬가 글자 그대로 넘어가요."],
      ["빈 결과","하나도 안 맞으면 어떻게 될까요?","*.csv","기본 설정의 <b>Bash</b>는 맞는 이름이 없으면 무늬를 그대로 남겨요.",["echo *.csv","ls *.csv"],"echo는 받은 글을 보여 줘요. ls는 그 이름을 찾다가 오류를 내요."],
      ["미리 보기","지울 범위를 먼저 좁혀요","ls","<b>rm에는 휴지통이 없어요.</b> a와 b 주문만 지울 생각이라면 먼저 ls로 두 무늬를 견줘요.",["ls order*.txt","ls order[ab].txt"],"목록에 a와 b만 남는지 살펴봐요. 여기서는 이름만 확인해요."]
    ]),
    lesson("viewer","긴 파일 살펴보기","빵집 일기를 넘겨 보고 메뉴가 바뀐 곳을 찾아요.",[
      ["쪽 넘기기","일기를 한 화면씩 읽어요","less","책장을 넘기듯 <b>less</b>로 세 줄씩 읽어요. Space로 다음 쪽, b로 앞쪽에 가요.",["less diary.txt"],"q를 누르면 일기를 닫고 명령 칸으로 돌아와요."],
      ["안에서 찾기","주문이 나온 줄로 건너뛰어요","/주문","일기를 열고 <b>/</b> 뒤에 찾을 말을 적어 Enter를 쳐요. n으로 다음 주문도 찾아요.",["less diary.txt"],"찾은 줄이 화면 맨 위로 와요. /주문 다음에는 n을 눌러 봐요."],
      ["세 가지 수","같은 메뉴를 다르게 세어요","wc","<b>wc</b>는 -l로 줄바꿈, -w로 공백으로 나뉜 낱말, -c로 바이트를 세요.",["wc -l menu.txt","wc -w menu.txt","wc -c menu.txt"],"옵션을 빼면 세 수가 차례로 나와요. 띄어쓰기와 줄바꿈도 용량에 들어가요."],
      ["바뀐 줄","어떤 빵 값이 올랐을까요?","diff","<b>diff</b>는 다른 줄을 찾아요. &lt; 쪽은 앞 파일, &gt; 쪽은 뒤 파일이에요. 순서도 바꿔 봐요.",["diff menu.txt new.txt","diff new.txt menu.txt"],"2c2는 앞 파일 둘째 줄이 뒤 파일 둘째 줄로 바뀌었다는 뜻이에요."],
      ["파일 종류","확장자 없이도 속을 살펴요","file","포장을 풀어 보듯 <b>file</b>은 내용을 보고 종류를 짐작해요. 메뉴와 현재 폴더를 견줘요.",["file menu.txt","file .","touch orders2.txt","file orders2.txt"],"text는 글, directory는 폴더, empty는 빈 파일이에요."],
      ["깨진 한글","한글을 읽는 방식을 맞춰요","UTF-8","같은 바이트도 읽는 약속이 다르면 한글이 깨져요. 이 약속을 <b>문자 인코딩</b>이라고 해요.",["file orders.txt","cat orders.txt"],"원본을 덮어쓰기 전에 편집기에서 UTF-8로 다시 열어 봐요. 한글 앱에서 더 배워요."],
      ["새 주문","뒤에 붙는 줄을 지켜봐요","tail","주문이 올 때마다 종이 끝에 한 줄이 붙어요. <b>tail -f</b>를 켜고 주문을 넣어 봐요.",["tail -f orders.txt","cat orders.txt"],"Ctrl+C로 지켜보기를 멈춘 뒤 cat으로 새 주문이 남았는지 확인해요."]
    ])
  ];
})();
