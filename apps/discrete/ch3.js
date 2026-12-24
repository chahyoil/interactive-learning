"use strict";
const [GRAPHBASIC,EULERTHM,HAMIL,TREEEDGE,PLANAR,MAPCOLOR]=(()=>{
  const ink="#243956", teal="#087f80", red="#c33547", gold="#ffcb60";
  const palette=["#ffffff","#ff9992","#80caff","#ffda72","#83deb2"];
  const label=(x,y,t,size=20,c=ink)=>'<text x="'+x+'" y="'+y+'" style="font-size:'+size+'px;fill:'+c+'">'+esc(t)+'</text>';
  const target=i=>' data-pin="'+i+'" style="cursor:pointer;touch-action:none"';
  SIZE.discrete3Board=[360,360,12];
  ART.discrete3Board=(w,d,h,{model:g})=>{
    const {v,e,colors=[],names=[],selected=[],small,regions,weights}=g;
    const r=small?17:25;
    let out='<g transform="translate(0 '+((w+d)/4-h/2)+')" data-d3="1" style="touch-action:none">';
    out+='<rect x="-299" y="-194" width="598" height="402" rx="29" fill="#8fa4bc" stroke="'+ink+'" stroke-width="3"/><rect x="-299" y="-204" width="598" height="402" rx="29" fill="#f6fafc" stroke="'+ink+'" stroke-width="3"/>';
    for(const x of [-277,277]) for(const y of [-181,175]) out+='<circle cx="'+x+'" cy="'+y+'" r="5" fill="#b7c9db"/>';
    regions?.forEach((a,i)=>out+='<polygon points="'+pts(a)+'" fill="'+(colors[i]||"#e6eef5")+'" stroke="'+ink+'" stroke-width="4" '+target(i)+'/>' );
    let tags="";
    e.forEach(([a,b],i)=>{
      const [x,y]=v[a],[u,t]=v[b], bend=g.bends?.[i]||0, X=(x+u)/2,Y=(y+t)/2;
      const len=Math.hypot(x-u,y-t)||1, dx=bend*(y-t)/len,dy=bend*(u-x)/len;
      const path='M'+x+' '+y+' Q'+(X+2*dx)+' '+(Y+2*dy)+' '+u+' '+t;
      const color=g.strokes?.[i]||ink;
      out+='<path d="'+path+'" style="fill:none;stroke:'+color+';stroke-width:'+(color===teal?9:5)+(color==="#acbbcb"?';stroke-dasharray:9 7':'')+'"/>';
      if(weights){
        const k=weights.length===6&&i>=4 ? .23 : 0, tx=X+dx+(x-u)*k,ty=Y+dy+(y-t)*k;
        tags+='<circle cx="'+tx+'" cy="'+ty+'" r="17" fill="#fff3cd" stroke="'+ink+'"/>'+label(tx,ty,weights[i]);
      }
    });
    out+=tags;
    v.forEach(([x,y],i)=>{
      const fill=colors[i]||"#fff", c=selected.includes(i)?teal:ink;
      out+='<g '+target(i)+'><circle cx="'+x+'" cy="'+(y+5)+'" r="'+r+'" fill="'+c+'"/><circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" style="stroke:'+c+';stroke-width:'+(selected.includes(i)?6:3)+'"/>'+label(x,y,names[i]??String.fromCharCode(65+i),small?16:21,fill===teal?"white":ink)+'</g>';
    });
    return out+'</g>';
  };

  const ring=(n,rx=218,ry=145,angle=0)=>seq(n,i=>{
    const t=2*Math.PI*i/n+angle;
    return [rx*Math.sin(t),-ry*Math.cos(t)];
  });
  const cycle=(n,k=0)=>seq(n,i=>[k+i,k+(i+1)%n]);
  const square=[[-173,-115],[173,-115],[173,115],[-173,115]], quad=cycle(4);
  const complete=n=>seq(n,i=>seq(i,j=>[j,i])).flat();
  const same=([x,y],a,b)=>x===a&&y===b||x===b&&y===a;
  const index=(e,a,b)=>e.findIndex(q=>same(q,a,b));
  const degree=({v,e})=>v.map((_,i)=>e.filter(q=>q.includes(i)).length);
  const odds=g=>degree(g).filter(x=>x%2).length;
  const letters=a=>a.map(i=>String.fromCharCode(65+i)).join(" → ");
  const choose=(s,title,opts)=>picks(title,"opt",opts,s.opt);
  const count=(s,title,values)=>pickN(title,"guess",values,s.guess,"개");
  const check=(s,n,why)=>s.guess<0?"먼저 그림에서 세어 보세요.":(s.guess===n?"맞아요. ":"다시 세어 볼까요? ")+why;
  const reset=()=>act("clear","처음부터",1);
  const toggle=(a,i)=>a.includes(i)?a.filter(j=>j!==i):[...a,i];
  const editable=(v,e,s,extra={})=>({v,e:s.edges??e,edit:true,...extra});
  const state=()=>({opt:0,guess:-1,edges:null,marks:[],route:[],first:-1,colors:[],note:"",size:5,pos:null});
  const step=(n,h,b,model,controls,explain,r,hud,legend)=>({n,h,b:"<p>"+b+"</p>",model,controls,explain,r,hud,legend});
  function lesson(id,title,sub,key,rows){
    const current=s=>rows[s.step], model=s=>current(s).model(s);
    function input(s,a,b,point){
      const g=model(s);
      s.note="";
      if(g.move && a===g.move.index){
        if(g.v.some(([x,y],i)=>i!==a&&Math.hypot(point[0]-x,point[1]-y)<60)) s.note="점끼리 겹치지 않게 조금 더 띄워요.";
        else s.pos=point;
        return;
      }
      if(g.paint){ s.colors[b]=s.opt+1; return; }
      if(g.mark){ s.marks=toggle(s.marks,b); return; }
      if(g.walk){
        const path=s.route;
        if(a!==b&&!path.length) path.push(a);
        const last=path.at(-1);
        if(last!==undefined&&index(g.e,last,b)<0) s.note="현재 점과 선으로 이어진 곳을 골라요.";
        else if(g.walk==="edge"&&index(traced(path),last,b)>=0) s.note="이미 지난 선이에요.";
        else if(g.walk==="vertex"&&path.includes(b)&&!(path.length===g.v.length&&b===path[0]&&g.close)) s.note="이미 들른 점이에요.";
        else if(path.length&&a!==b&&a!==last) s.note="노란 점에서 출발해요.";
        else path.push(b);
        return;
      }
      if(!g.edit&&!g.pool) return;
      if(a===b){
        if(s.first<0){ s.first=a; return; }
        a=s.first;
      }
      s.first=-1;
      if(a===b) return;
      if(g.pool){
        const i=index(g.pool,a,b);
        if(i<0) s.note="그림에 있는 길만 골라요.";
        else s.marks=toggle(s.marks,i);
      }else if(g.allowed&&index(g.allowed,a,b)<0) s.note=g.reason||"집과 우물을 하나씩 골라요.";
      else {
        const i=index(g.e,a,b);
        if(g.one){s.edges=i<0?[...g.base,[a,b]]:g.base;return;}
        s.edges=i<0?[...g.e,[a,b]]:g.e.filter((_,j)=>i!==j);
        s.guess=-1;
      }
    }
    return {id,title,sub,key,legend:SIM,init:()=>({step:0,...state()}),enter:s=>Object.assign(s,state()),
      goals:rows.flatMap((t,i)=>i%2?[]:[[t.h,i]]),
      acts:{clear:s=>Object.assign(s,state()),undo:s=>{s.route.pop();s.note="";},hint:s=>{s.route=solution.slice(0,s.route.length+1);s.note="";}},
      changed:(s,k)=>{if(k==="opt"&&!model(s).paint){s.guess=-1;s.marks=[];s.edges=null;s.first=-1;s.note="";s.route=[];}},
      hud:s=>{const g=model(s);return current(s).hud?.(s,g)??[["점",g.v.length+"개"],["선",g.e.length+"개",1]];},
      steps:rows.map(t=>({n:t.n,h:t.h,b:t.b,k:t.controls?"직접 해보기":"개념",r:t.r,legend:t.legend,
        c:s=>{const g=model(s);return (t.controls?ctl(t.controls(s,g)):"")+"<p>"+(s.note||t.explain(s,g))+"</p>";},
        scene:s=>{
          const g=model(s);
          if(s.first>=0) g.selected=[s.first];
          if(g.walk){
            const used=traced(s.route);
            g.strokes=g.e.map(([a,b])=>index(used,a,b)>=0?teal:null);
            g.colors=g.v.map((_,i)=>i===s.route.at(-1)?gold:s.route.includes(i)?teal:null);
          }
          return {B:[part("discrete3Board","pins",0,0,{model:g,receive:input})],V:[[-180,180,225],[180,-180,-210]]};
        }}))};
  }
  // Keep the temporary rubber band in local SVG coordinates, including when zoomed.
  document.addEventListener("pointerdown",ev=>{
    const pin=ev.target.closest?.("[data-pin]"),board=pin?.closest("[data-d3]");
    if(!board||!ev.isPrimary||ev.button!==0) return;
    const obj=objs.get("boxpins")?.d;
    if(!obj?.receive||objs.get("boxpins").dead) return;
    ev.stopPropagation();ev.preventDefault();
    const a=+pin.dataset.pin, g=obj.model, [x,y]=g.v[a];
    if(g.move&&a!==g.move.index) return;
    const local=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(board.getScreenCTM().inverse());
    const band=document.createElementNS(NS,"line");
    band.style.cssText="stroke:#087f80;stroke-width:5;stroke-dasharray:8 5;pointer-events:none";
    band.setAttribute("x1",x);band.setAttribute("y1",y);
    function move(e){
      if(!board.isConnected||g.paint||g.mark) return;
      const p=local(e);
      if(g.move){
        pin.setAttribute("transform","translate("+(p.x-x)+" "+(p.y-y)+")");
        const paths=board.querySelectorAll("path");
        g.e.forEach(([i,j],k)=>{if(j===a) paths[k].setAttribute("d","M"+g.v[i]+" L"+p.x+" "+p.y);});
        return;
      }
      band.setAttribute("x2",p.x);band.setAttribute("y2",p.y);board.append(band);
    }
    function finish(e){
      window.removeEventListener("pointermove",move);window.removeEventListener("pointerup",finish);window.removeEventListener("pointercancel",finish);band.remove();
      if(g.move){
        pin.removeAttribute("transform");
        const paths=board.querySelectorAll("path");
        g.e.forEach(([i,j],k)=>{if(j===a) paths[k].setAttribute("d","M"+g.v[i]+" L"+g.v[j]);});
      }
      if(e.type==="pointercancel"||!board.isConnected||objs.get("boxpins")?.d!==obj||objs.get("boxpins").dead) return;
      const p=local(e), b=g.v.findIndex(([u,v])=>Math.hypot(p.x-u,p.y-v)<(g.small?21:35));
      if(!g.paint&&!g.move&&b<0) return;
      obj.receive(S,a,g.paint||g.move?a:b,[Math.max(-245,Math.min(245,p.x)),Math.max(-150,Math.min(150,p.y))]);draw();
    }
    window.addEventListener("pointermove",move);window.addEventListener("pointerup",finish);window.addEventListener("pointercancel",finish);
  },true);
  const traced=p=>p.slice(1).map((b,i)=>[p[i],b]);
  const drag="점에서 다른 점까지 끌거나 두 점을 차례로 눌러요. 같은 선을 다시 이으면 지워져요.";
  const oddColors=g=>degree(g).map(d=>d%2?gold:null);
  const friends=[...cycle(5),[0,2],[0,3]];
  const sum=g=>degree(g).reduce((a,b)=>a+b,0);
  const basic=lesson("graph-basics","점과 선으로 그리기","친구 한 쌍을 이으면 몇 명의 차수가 바뀔까요?","그래프 꼭짓점 변 차수 악수 정리 홀수 동형",[
    step("친구 그리기","친한 두 사람을 이어요","친구 수첩을 그림으로 바꿔 봐요. 사람은 <b>꼭짓점</b>, 친구 사이는 <b>변</b>이에요. 이렇게 점과 선으로 관계를 그린 게 <b>그래프</b>예요.",
      s=>editable(ring(5),[[0,1]],s),reset,(s,g)=>g.e.length+"쌍이 친구예요. "+(index(g.e,0,2)<0?"A와 C도 이어 볼까요?":"A와 C가 친구로 이어졌어요."),drag),
    step("차수 세기","한 점에 닿은 선을 세요","한 사람의 친구 수처럼 점에 닿은 선 끝의 수를 <b>차수</b>라고 해요. 점을 골라 노란 점의 차수를 맞혀 보세요.",
      s=>({v:ring(5),e:friends,colors:seq(5,i=>i===s.opt?gold:null),strokes:friends.map(q=>q.includes(s.opt)?teal:null)}),
      s=>choose(s,"사람",["A","B","C","D","E"])+count(s,"차수",[1,2,3,4]),(s,g)=>check(s,degree(g)[s.opt],"청록색 선이 "+degree(g)[s.opt]+"개예요.")),
    step("양끝 세기","선 하나는 두 번 세요","점 안에 차수를 적었어요. 선을 하나 더 긋기 전에 차수의 합이 얼마나 늘지 짐작해 보세요.",
      s=>{const g=editable(square,quad,s);return {...g,names:degree(g)};},reset,(s,g)=>degree(g).join(" + ")+" = <b>"+sum(g)+"</b>예요. 선 "+g.e.length+"개의 양끝을 세면 같은 값이에요.",drag),
    step("홀수 찾기","홀수 차수인 점을 골라요","선을 홀수 개 만나는 점을 눌러 보세요. 한 번 더 누르면 표시가 지워져요.",
      s=>({v:ring(5),e:friends,mark:true,colors:seq(5,i=>s.marks.includes(i)?gold:null)}),reset,
      (s,g)=>degree(g).every((d,i)=>!!(d%2)===s.marks.includes(i))?"C와 D, 두 점을 찾았어요!":"고른 점 "+s.marks.length+"개 중 홀수 차수는 "+s.marks.filter(i=>degree(g)[i]%2).length+"개예요."),
    step("악수 정리","홀수 점이 셋일 수 있을까요?","선을 바꿔 노란 점을 세 개 만들어 보세요. 선 하나를 바꾸면 양끝의 홀짝이 함께 뒤집혀요.",
      s=>{const g=editable(ring(6),[[0,1],[2,3]],s);return {...g,names:degree(g),colors:oddColors(g)};},reset,
      (s,g)=>"홀수 점은 "+odds(g)+"개예요. 차수 합이 짝수라 홀수 항도 짝수 개여야 해요.","이게 <b>악수 정리</b>예요. 한 번 악수할 때 두 사람의 악수 횟수가 각각 하나씩 늘어요."),
    step("교통 지도","어디를 점으로 잡을까요?","지하철은 이웃한 역끼리, 도로는 바로 이어진 교차로끼리 연결해요. 빠진 구간을 그려 보세요.",
      s=>editable([[-220,0],[0,0],[220,0],[0,135],[0,-135]],[[0,1],[1,2],[1,3]],s,{names:s.opt?["가","나","다","라","마"]:["A","B","C","D","E"]}),
      s=>choose(s,"지도",["지하철","도로"]),(s,g)=>index(g.e,1,4)>=0?"가운데에서 위로 가는 구간이 생겼어요.":s.opt?"나와 마 사이에 도로를 내세요.":"B역과 E역 사이를 이어요."),
    step("다른 배치","자리를 바꿔도 친구일까요?","같은 네 사람을 다른 자리에 앉혔어요. 선이 교차해도 그곳에 점이 없으면 서로 만난 게 아니에요.",
      s=>({v:s.opt?[square[0],square[2],square[1],square[3]]:square,e:quad,strokes:[teal,null,null,teal]}),
      s=>choose(s,"자리",["처음","B와 C 바꾸기"]),()=>"두 그림에서 A의 친구는 B와 D예요. 나머지 친구 쌍도 그대로예요.")
  ]);

  const bridge={v:[[-185,0],[175,0],[0,-138],[0,138]],e:[[0,2],[0,2],[0,3],[0,3],[0,1],[1,2],[1,3]],bends:[40,-40,40,-40]};
  const split={v:[[-228,90],[-139,-105],[-52,90],[52,90],[139,-105],[228,90]],e:[...cycle(3),...cycle(3,3)]};
  const diagonal=[...quad,[0,2]];
  const back=()=>act("undo","한 걸음 뒤로",1)+reset();
  const trailHud=(s,g)=>[["지난 선",Math.max(0,s.route.length-1)+" / "+g.e.length,1]];
  const euler=lesson("euler-trail","한붓그리기 규칙","들어오는 길과 나가는 길을 짝지어 봐요.","오일러 경로 한붓그리기 쾨니히스베르크 다리 홀수 차수",[
    step("일곱 다리","다리마다 한 번씩 건널 수 있을까요?","쾨니히스베르크의 산책 문제예요. 땅 네 곳을 점으로, 다리 일곱 개를 선으로 바꿨어요. 같은 두 땅 사이에도 다리가 둘일 수 있어요.",
      ()=>bridge,null,()=>"선을 빠짐없이 한 번씩 지나는 길을 <b>오일러 경로</b>라고 해요. 땅은 다시 들러도 돼요."),
    step("홀수 세기","굽은 다리도 따로 세요","A에서 시작해 각 땅에 닿은 다리를 세어 보세요. 차수가 홀수인 땅은 몇 곳일까요?",
      s=>({...bridge,...(s.guess<0?{}:{names:degree(bridge),colors:oddColors(bridge)})}),
      s=>count(s,"홀수 점",[0,2,3,4]),s=>check(s,odds(bridge),"차수가 5, 3, 3, 3이라 네 곳 다 홀수예요.")),
    step("드나듦","중간에 들르면 두 개씩 써요","B에 들어왔다 나갈 때마다 선 두 개를 써요. B에 남은 선이 하나면 그 선으로 들어온 뒤 어떻게 될까요?",
      s=>({v:[[-210,-110],[0,0],[210,-110],[0,142]],e:[[0,1],[1,2],[2,3],[3,1]],strokes:seq(4,i=>i<[1,2,4][s.opt]?teal:null)}),
      s=>choose(s,"쓴 선",["A → B","B → C도","C → D → B도"]),s=>["B에 들어왔어요. 아직 두 길이 남았어요.","한 쌍을 썼어요. B에 붙은 선 하나가 남아요.","B에서 더 나갈 수 없어요. 홀수 점은 시작이나 끝이어야 해요."][s.opt]),
    step("양 끝점","홀수 점이 길의 끝을 정해요","선이 한 덩어리일 때 홀수 점이 0개면 돌아오고 2개면 그 둘이 양 끝이에요. 4개 이상이면 양 끝에 다 놓을 수 없어요.",
      s=>{const g={v:square,e:[quad,diagonal,complete(4)][s.opt]};return {...g,colors:oddColors(g)};},
      s=>choose(s,"대각선",["없음","하나","둘"])+picks("한붓그리기","guess",["돌아옴","다른 끝","불가능"],s.guess),
      (s,g)=>s.guess<0?"노란 점을 세어 판정해요.":(s.opt===s.guess?"맞아요. ":"다시 살펴봐요. ")+odds(g)+"개라 "+["출발점으로 돌아와요.","A와 C가 양 끝이에요.","한 번에 못 그려요."][s.opt]),
    step("한 덩어리","홀수 점이 없어도 막혀요","두 삼각형 사이에 선을 하나 놓아 보세요. 선이 있는 점끼리 오갈 수 있어야 한붓그리기가 돼요.",
      s=>({...split,e:s.opt?[...split.e,[2,3]]:split.e,colors:s.opt?[null,null,gold,gold]:[]}),
      s=>choose(s,"C와 D 사이",["끊기","잇기"]),s=>s.opt?"C에서 왼쪽을 돌고 D로 건너가 오른쪽을 돌아요.":"모두 짝수여도 다른 삼각형으로 건너갈 수 없어요."),
    step("길 고치기","선 하나로 홀수 점을 줄여요","다섯 점 중 네 점이 홀수예요. 아직 선이 없는 두 노란 점을 이어 홀수 점을 두 개로 줄여 보세요.",
      s=>{const base=[...quad,...seq(4,i=>[i,4])],g=editable([...square,[0,0]],base,s);
        return {...g,base,one:true,allowed:[[0,2],[1,3]],reason:"마주 보는 두 모서리를 이어요.",bends:[0,0,0,0,0,0,0,0,65],colors:oddColors(g)};},
      reset,(s,g)=>g.e.length===9?"홀수 점이 둘 남았어요. 두 노란 점이 시작과 끝이에요.":"마주 보는 두 점 사이를 끌어 새 길 하나를 놓아요."),
    step("따라 그리기","A에서 C까지 전부 지나 보세요","점을 순서대로 눌러 청록색 선을 늘려요. 노란 점이 지금 위치예요. 중간 점은 여러 번 들러도 돼요.",
      ()=>({v:square,e:diagonal,walk:"edge"}),back,
      s=>s.route.length===6?"다섯 선을 한 번씩 지났어요!":letters(s.route)||"A에서 A로 돌아오는 네모를 먼저 그려 볼까요?",
      "짝수 점만 있으면 미사용 선을 따라가다 출발점에서 멈춰요. 남은 선이 닿는 곳에서 또 돌아 그 길을 끼워 넣어요.",trailHud),
    step("고리 잇기","홀수 점 둘도 고리로 풀어요","두 홀수 점 사이에 임시 선을 보태면 모두 짝수가 돼요. 한 바퀴 돈 뒤 임시 선만 빼면 어디가 양 끝일까요?",
      s=>({v:square,e:s.opt===1?[...diagonal,[0,2]]:diagonal,bends:[0,0,0,0,0,58],strokes:s.opt===1?[null,null,null,null,null,red]:[],colors:s.opt===1?[]:[gold,null,gold]}),
      s=>choose(s,"임시 선",["준비","더하기","빼기"]),s=>s.opt===1?"빨간 선까지 넣고 A → B → C → D → A → C → A로 돌아요.":"A와 C가 열린 길의 양 끝이에요.","music 앱의 한붓그리기 퍼즐에서도 먼저 홀수 점부터 찾아보세요.")
  ]);

  const dodeca={small:true,v:[...ring(5,245,175),...ring(10,155,113),...ring(5,76,56,Math.PI/5)],
    e:[...cycle(5),...cycle(10,5),...cycle(5,15),...seq(5,i=>[i,5+2*i]),...seq(5,i=>[15+i,6+2*i])]};
  function tour(g,path){
    const last=path.at(-1);
    if(path.length===g.v.length) return index(g.e,last,path[0])>=0?[...path,path[0]]:null;
    for(const q of g.e) if(q.includes(last)){
      const b=q[0]+q[1]-last;
      if(!path.includes(b)){const result=tour(g,[...path,b]);if(result) return result;}
    }
    return null;
  }
  const solution=tour(dodeca,[0]);
  const star={v:[[-205,88],[0,0],[205,88],[0,-141]],e:[[0,1],[1,2],[1,3]]};
  const routeHud=(s,g)=>[["방문한 점",new Set(s.route).size+" / "+g.v.length,1]];
  const fact=n=>n<2?1:n*fact(n-1);
  const costs=[2,4,3,5,8,7], roads=[...diagonal,[1,3]];
  const trip=s=>[[0,1,2,3,0],[0,2,1,3,0],[0,1,3,2,0]][s.opt];
  const hamil=lesson("hamilton","모든 점을 한 번씩만","모든 집에 딱 한 번씩 편지를 전해요.","해밀턴 경로 순환 정십이면체 외판원",[
    step("배달 순서","각 집에 한 번씩 들러요","우편배달부가 들른 집에 표시를 남겨요. 모든 점을 한 번씩 방문하는 <b>해밀턴 경로</b>를 찾아보세요.",
      ()=>({v:ring(5),e:friends,walk:"vertex"}),back,s=>s.route.length===5?"배달 끝! 안 쓴 선이 남아도 돼요.":letters(s.route)||"첫 집을 눌러 출발해요.",null,routeHud),
    step("돌아오기","첫 집으로 돌아갈 수 있을까요?","마지막 점에서 첫 점으로 곧장 돌아오면 <b>해밀턴 순환</b>이에요. 네 집을 돈 뒤 첫 집을 다시 눌러요.",
      ()=>({v:square,e:diagonal,walk:"vertex",close:true}),back,s=>s.route.length===5?"한 바퀴 완성!":letters(s.route)||"대각선을 먼저 쓰면 어떻게 될까요?",null,routeHud),
    step("선과 점","홀수 점만으로는 몰라요","두 그림 모두 차수가 홀수인 점이 네 개예요. 네 점을 한 번씩 방문하는 길이 있는지 비교해요.",
      s=>s.opt?star:{v:square,e:complete(4)},s=>choose(s,"그림",["전부 연결","세 갈래"]),
      s=>s.opt?"세 잎을 다 가려면 가운데 B를 다시 지나야 해요.":"A → B → C → D면 돼요. 한붓그리기는 안 돼요."),
    step("입체 퍼즐","정십이면체의 스무 점을 돌아요","정십이면체의 모서리를 펼쳐 그렸어요. 점을 눌러 한 바퀴 돌아요. ‘한 칸 보기’는 A에서 시작하는 예시로 바꿔 한 칸씩 보여 줘요.",
      ()=>({...dodeca,walk:"vertex",close:true}),()=>act("hint","한 칸 보기")+back(),
      s=>s.route.length===21?"스무 점을 돌고 출발점에 도착했어요!":s.route.length?"최근 경로 "+letters(s.route.slice(-5)):"각 점에는 모서리 세 개가 닿아요.",null,routeHud),
    step("순서 세기","집 하나가 늘면 몇 배일까요?","어디든 바로 갈 수 있어요. 출발지는 A로 고정하고 반대 방향은 따로 세요. 남은 집의 방문 순서는 몇 가지일까요?",
      s=>({v:ring(s.size),e:complete(s.size),colors:[gold],small:s.size>7}),
      s=>range("집 수","size",s.size,3,10,1,s.size+"채","3채","10채"),
      s=>seq(s.size-1,i=>s.size-1-i).join(" × ")+" = <b>"+num(fact(s.size-1))+"가지</b>예요."),
    step("가장 짧게","같은 네 집도 거리가 달라요","모든 집을 한 번씩 들러 돌아오는 길 중 거리가 가장 짧은 길을 찾는 게 <b>외판원 문제</b>예요. 세 길을 비교해요.",
      s=>({v:square,e:roads,weights:costs,strokes:roads.map(([a,b])=>index(traced(trip(s)),a,b)>=0?teal:"#acbbcb")}),
      s=>choose(s,"방문 순서",["ABCDA","ACBDA","ABDCA"]),
      s=>{const a=traced(trip(s)).map(q=>costs[index(roads,...q)]);return a.join(" + ")+" = "+a.reduce((x,y)=>x+y)+" km예요.";},
      "algo 앱에서 두 지점 사이의 최단 길도 살펴보세요.",null,EX),
    step("끊긴 다리","다리 하나로 돌아올 수 있을까요?","두 마을 사이에 다리가 하나예요. 모든 집에 한 번씩 들른 뒤 출발점으로 돌아올 수 있을까요?",
      s=>({...split,e:[...split.e,[2,3]],strokes:[null,null,null,null,null,null,s.guess<0?teal:red]}),
      s=>picks("순환","guess",["가능","불가능"],s.guess),
      s=>s.guess<0?"다른 마을에 갔다가 돌아오는 길을 생각해요.":(s.guess?"맞아요. ":"어려워요. ")+"같은 다리를 다시 건너면 양 끝 집도 다시 지나게 돼요.")
  ]);

  // Each edge either joins two components or closes a cycle.
  function forest(n,e){
    let group=seq(n,i=>i),loops=0;
    for(const [a,b] of e){
      const u=group[a],v=group[b];
      if(u===v) loops++;
      else group=group.map(k=>k===v?u:k);
    }
    const parts=new Set(group).size;
    return {parts,loops,tree:parts===1&&!loops};
  }
  const report=(s,g)=>{
    const f=forest(g.v.length,g.e);
    return f.tree?"한 덩어리이고 고리가 없어요. 나무예요!":f.parts+"덩어리예요. "+(f.loops?"고리도 있어요.":"고리는 없어요.");
  };
  const branch=[[0,-140],[-135,-22],[135,-22],[-220,120],[-68,120],[68,120],[220,120]];
  const limbs=seq(6,i=>[Math.floor(i/2),i+1]);
  const net=[...quad,[0,2]], fees=[2,5,3,6,1];
  const spanning=(s,paid=false)=>({v:square,e:net,pool:net,weights:paid?fees:null,strokes:net.map((_,i)=>s.marks.includes(i)?teal:"#acbbcb")});
  const chosen=s=>s.marks.map(i=>net[i]);
  const price=s=>s.marks.reduce((a,i)=>a+fees[i],0);
  const tree=lesson("tree-edge","나무: 고리가 없는 연결","어느 길 하나도 뺄 수 없는 길망을 만들어요.","트리 나무 연결 고리 간선 뼈대 최소 신장 나무",[
    step("나무 판정","가지가 한 덩어리로 이어져요","나뭇가지처럼 갈라지고 다시 만나지 않아요. 점들이 연결되고 고리가 없는 그래프를 <b>나무</b>라고 해요.",
      s=>({v:branch,e:[limbs,limbs.slice(1),[...limbs,[3,4]]][s.opt]}),
      s=>choose(s,"가지",["그대로","빼기","잇기"]),report),
    step("자라기","새 점 하나에 선 하나씩","첫 점에는 선이 없어요. 새 점을 선 하나로 붙이면 고리 없이 나무가 자라요. 점보다 선이 몇 개 적을까요?",
      s=>({v:branch.slice(0,s.size),e:limbs.slice(0,s.size-1)}),
      s=>range("점 수","size",s.size,1,7,1,s.size+"개","1개","7개"),
      (s,g)=>"점 "+s.size+"개에 선 "+g.e.length+"개예요. 끝가지부터 하나씩 떼어 봐도 점과 선이 함께 줄어요.","점이 n개인 나무의 선은 <b>n − 1개</b>예요. 끝까지 떼면 점 하나만 남거든요."),
    step("길 끊기","한 선을 지우면 두 조각이에요","나무에서는 두 점을 잇는 단순한 길이 하나뿐이에요. 두 길이 다르면 갈라졌다 만나는 곳에 고리가 생겨요.",
      s=>({v:branch,e:limbs.filter((_,i)=>i!==[-1,0,5][s.opt])}),
      s=>choose(s,"지울 선",["없음","AB","CG"]),report),
    step("고리 만들기","새 길과 원래 길이 만나요","나무에 길 하나를 더 이어요. 양 끝 사이의 원래 길을 따라 돌아오면 고리 하나가 완성돼요.",
      s=>editable(branch,limbs,s),reset,(s,g)=>{const f=forest(g.v.length,g.e);return f.loops?"고리가 있어요. 고리 위 선을 하나 지워 보세요.":report(s,g);},drag),
    step("뼈대 고르기","모든 곳을 세 선으로 이어요","점선은 놓을 수 있는 길이에요. 양 끝을 끌어 이어 네 점이 다 연결된 <b>뼈대 나무</b>를 만들어요.",
      s=>spanning(s),reset,s=>report(s,{v:square,e:chosen(s)}),
      "선이 세 개여도 삼각형을 만들면 한 점이 남아요. 연결 여부도 확인해야 해요.",s=>[["고른 선",s.marks.length+"개",1]]),
    step("공사비","가장 싼 뼈대를 찾아요","길에 적힌 수가 공사비예요. 양 끝을 이어 길을 고르세요. 다시 이으면 빠져요. 가장 싼 세 길로도 연결될까요?",
      s=>spanning(s,true),reset,s=>forest(4,chosen(s)).tree?(price(s)===6?"1 + 2 + 3 = 6! 가장 싼 세 길이라 더 줄일 수 없어요.":"나무가 됐어요. 더 비싼 선을 바꿔 보세요."):report(s,{v:square,e:chosen(s)}),
      "이렇게 비용의 합이 가장 작은 뼈대를 최소 신장 나무라고 해요.",s=>[["선택",s.marks.length+"개"],["비용 합",price(s),1]],EX),
    step("위아래 관계","한 단계 위는 누구일까요?","한 사람에서 자녀와 손주로 내려가는 가계도와 폴더 안에 폴더를 넣은 구조를 짝지어 봐요.",
      s=>({v:branch,e:limbs,names:s.opt?["홈","글","사진","시","일기","봄","여름"]:["나","딸","아들","가","나래","다","라"],colors:[null,s.guess===0?gold:null,s.guess===1?gold:null,null,null,teal]}),
      s=>choose(s,"구조",["가계도","폴더"])+picks(s.opt?"봄의 상위 폴더":"다의 부모", "guess",s.opt?["글","사진"]:["딸","아들"],s.guess),
      s=>s.guess<0?"청록색 점에서 한 단계만 올라가요.":(s.guess?"맞아요. ":"다시 따라가 봐요. ")+(s.opt?"봄은 사진 안에 있어요.":"다는 아들의 자녀예요."),"algo 앱에서는 그래프를 탐색하며 처음 도착한 길로 나무를 만들어요.")
  ]);

  const plane=s=>({v:square,e:s.opt?diagonal:quad});
  const solids=[
    {v:[[-200,128],[200,128],[0,-148],[0,25]],e:complete(4),faces:4},
    {v:[...square,...square.map(a=>a.map(x=>x*.48))],e:[...quad,...cycle(4,4),...seq(4,i=>[i,i+4])],faces:6},
    {v:[...ring(3,254,186),...ring(3,92,63,Math.PI/3)].map(([x,y])=>[x,y+33]),e:[...cycle(3),...cycle(3,3),...seq(3,i=>[[i,3+i],[i,3+(i+2)%3]]).flat()],faces:8,small:true}
  ];
  const utilities=seq(3,i=>seq(3,j=>[i,3+j])).flat();
  const wells={v:[[-190,-118],[0,-118],[190,-118],[-190,118],[0,118],[190,118]],names:["집1","집2","집3","우1","우2","우3"]};
  const formula=(v,e,f)=>v+" − "+e+" + "+f+" = <b>"+(v-e+f)+"</b>";
  const planar=lesson("planar-euler","평면 그래프와 오일러 공식","선을 그어 방을 나누면 무엇이 그대로일까요?","평면 그래프 오일러 공식 면 정다면체 집 우물",[
    step("교차 풀기","D를 삼각형 안으로 끌어요","실 두 가닥이 엉켰어요. 점을 옮겨 선이 끝점에서만 만나게 그릴 수 있다면 <b>평면 그래프</b>예요.",
      s=>({v:[[-222,-118],[220,-118],[220,132],s.pos||[-215,132]],e:complete(4),move:{index:3},colors:[null,null,null,gold]}),
      reset,(s,g)=>{const [x,y]=g.v[3];return y>-118&&x<220&&442*(y+118)<250*(x+222)?"교차가 사라졌어요. 선 여섯 개는 그대로예요.":"노란 점을 B 가까이, 삼각형 안쪽에 놓아요.";}),
    step("바깥도 면","담장 밖도 한 구역이에요","울타리 안팎처럼 선으로 나뉜 구역을 <b>면</b>이라고 해요. 네모 안을 나눴을 때 바깥까지 몇 면일까요?",
      plane,s=>choose(s,"대각선",["없음","하나"])+count(s,"면 수",[1,2,3,4]),
      s=>check(s,2+s.opt,"안쪽 "+(s.opt+1)+"개와 바깥 1개예요.")),
    step("오일러 공식","선을 그을 때마다 면도 늘어요","점 V, 선 E, 면 F를 세어 <b>V − E + F</b>를 계산해요. 한 덩어리인 평면 그림에서 값을 확인해 보세요.",
      s=>({v:ring(6),e:[...cycle(6),...seq(s.opt,i=>[0,i+2])]}),
      s=>choose(s,"A에서 긋는 대각선",["0개","1개","2개","3개"]),
      (s,g)=>formula(g.v.length,g.e.length,2+s.opt)+"예요. 선과 면이 하나씩 늘어 서로 지워져요.",
      "고리 위 선을 하나씩 지우면 연결은 남고 면도 하나씩 줄어요. 마지막 나무는 점 n개, 선 n−1개, 면 1개라 값이 2예요."),
    step("입체 펼치기","바깥 면을 다시 덮어 봐요","볼록한 입체의 한 면을 벌려 안을 들여다보면 평면 그림이 돼요. 벌린 면이 바깥 면이에요. 각 입체의 면 수를 맞혀요.",
      s=>solids[s.opt],s=>choose(s,"입체",["정사면체","정육면체","정팔면체"])+count(s,"면 수",[4,6,8]),
      (s,g)=>check(s,g.faces,formula(g.v.length,g.e.length,g.faces)+"예요.")),
    step("선의 한계","다섯 점을 전부 이을 수 있을까요?","겹선과 자기 자신을 잇는 선 없이 연결한 평면 그림에서 점이 3개 이상이면 <b>E ≤ 3V − 6</b>이에요.",
      s=>({v:ring(4+s.opt),e:complete(4+s.opt)}),s=>choose(s,"모든 쌍 잇기",["4점","5점","6점"]),
      (s,g)=>"선 "+g.e.length+"개, 한계 "+(3*g.v.length-6)+"개예요. "+(s.opt?"어떻게 옮겨도 교차해요.":"D를 안으로 옮기면 돼요."),
      "면마다 선을 적어도 세 번 세고 선마다 양쪽을 세니 3F ≤ 2E예요. F = 2 − V + E를 넣어 정리해요."),
    step("집과 우물","세 집에서 세 우물로 이어요","각 집에서 우물 세 곳으로 모두 길을 내세요. 집에서 우물로 끌면 선이 생겨요. 교차점에 새 점을 둘 수는 없어요.",
      s=>({...wells,e:s.edges??[],allowed:utilities,edit:true}),reset,
      (s,g)=>g.e.length===9?"아홉 길을 다 이었어요. 선을 굽혀도 교차를 없앨 수 있을까요?":"아직 "+(9-g.e.length)+"개가 남았어요. 같은 길을 다시 이으면 지워져요."),
    step("네 변 이상","삼각형이 생길 수 없어요","집과 우물을 번갈아 지나야 하니 세 걸음으로 돌아올 수 없어요. 교차가 없다면 면마다 적어도 네 변이 필요해요.",
      s=>({...wells,e:utilities,strokes:utilities.map(([a,b])=>s.opt===0&&a<2&&b<5?teal:null)}),
      s=>choose(s,"세어 보기",["가장 짧은 고리","필요한 면","선의 양쪽"]),
      s=>["집1 → 우1 → 집2 → 우2 → 집1은 네 걸음이에요.","V = 6, E = 9라서 F = 2 − 6 + 9 = 5여야 해요.","5면에는 최소 20번이 필요해요. 선의 양쪽은 18번뿐이라 모자라요."][s.opt])
  ]);

  const regions=[
    [[-240,-150],[240,-150],[72,-42],[-72,-42]],
    [[240,-150],[240,150],[0,150],[0,72],[72,-42]],
    [[0,150],[-240,150],[-240,-150],[-72,-42],[0,72]],
    [[-72,-42],[72,-42],[0,72]]
  ];
  const capital=[[0,-100],[145,46],[-145,46],[0,-3]];
  const grid={v:seq(6,i=>[(i%3-1)*185,i<3?-98:98]),e:[[0,1],[1,2],[3,4],[4,5],[0,3],[1,4],[2,5]]};
  const paint=(s,g)=>{
    const clash=([a,b])=>s.colors[a]&&s.colors[a]===s.colors[b];
    return {...g,paint:true,colors:g.v.map((_,i)=>palette[s.colors[i]||0]),strokes:g.e.map(q=>clash(q)?red:ink)};
  };
  const brush=n=>s=>choose(s,"붓 색",["분홍","파랑","노랑","초록"].slice(0,n))+reset();
  const progress=(s,g)=>{
    const bad=g.strokes.filter(c=>c===red).length,left=g.colors.filter(c=>c===palette[0]).length;
    return bad?"빨간 선 "+bad+"개의 양쪽 색이 같아요. 한쪽을 다시 칠해요.":left?"아직 흰 곳이 "+left+"개예요. 붓 색을 고르고 그림을 눌러요.":"완성! "+new Set(g.colors).size+"가지 색으로 이웃을 구분했어요.";
  };
  const map={v:capital,e:complete(4),regions};
  const paintHud=(s,g)=>[["쓴 색",new Set(s.colors.filter(Boolean)).size+"가지"],["같은 색 이웃",g.strokes.filter(c=>c===red).length+"쌍",1]];
  const color=lesson("graph-coloring","지도 색칠과 그래프 색칠","이웃끼리 구분하려면 물감이 몇 가지 필요할까요?","그래프 색칠 지도 이웃 색수 홀수 고리 네 색 정리",[
    step("국경 찾기","국경을 선으로 바꿔요","지도에 핀을 꽂듯 나라마다 점을 놓아요. 국경을 선으로 나누는 두 나라를 이어요. 모서리 한 점에서만 만나면 이웃으로 세지 않아요.",
      s=>({...map,e:s.edges??[],edit:true}),reset,
      (s,g)=>g.e.length===6?"네 나라가 둘씩 모두 이웃이에요.":"이웃 "+g.e.length+"쌍을 이었어요. 이웃한 두 나라의 점을 차례로 눌러요."),
    step("붓 고르기","이웃끼리 다른 색으로 칠해요","선으로 이은 두 점의 색이 다르면 돼요. 멀리 떨어진 나라에는 같은 물감을 다시 써도 돼요.",
      s=>paint(s,{v:square,e:quad}),brush(3),progress,"마주 보는 A와 C는 선으로 이어져 있지 않아요. B와 D도 그래요.",paintHud),
    step("최소 색","삼각형에 두 색으로 될까요?","칠할 수 있는 가장 적은 색 수를 <b>색수</b>라고 해요. 두 색으로 시작해 보고 막히면 세 번째 붓을 써요.",
      s=>paint(s,{v:square,e:diagonal}),brush(3),progress,"A, B, C가 서로 이웃이라 세 색이 꼭 필요해요. D는 B의 색을 빌려요.",paintHud),
    step("격자 무늬","옆 칸도 아래 칸도 바꿔요","바둑판처럼 가로세로로 한 칸 갈 때마다 색을 바꿔요. 두 길로 같은 점에 갔을 때 색이 맞는지 확인해요.",
      s=>paint(s,grid),brush(2),progress,"오른쪽 다음 아래로 가도, 아래 다음 오른쪽으로 가도 두 번 바뀌어 처음 색으로 돌아와요.",paintHud),
    step("홀수 고리","마지막 점의 색이 겹쳐요","다섯 점을 따라 두 색을 번갈아 칠해 보세요. 처음과 마지막이 이웃이라 한 곳에 다른 색이 필요해요.",
      s=>paint(s,{v:ring(5),e:cycle(5)}),brush(3),progress,"홀수 길이의 고리 하나는 마지막 점에 세 번째 색을 쓰면 충분해요.",paintHud),
    step("네 색 지도","가운데 나라까지 칠해요","바깥 세 나라가 서로 이웃이고 가운데 나라는 셋과 다 닿아요. 나라 안을 눌러 네 색으로 지도를 완성해요.",
      s=>paint(s,map),brush(4),progress,"각 나라가 한 덩어리인 평면 지도는 네 색이면 충분해요. 이 <b>네 색 정리</b>의 증명에는 컴퓨터도 쓰였어요.",paintHud),
    step("물감 부족","세 색만 남으면 어떻게 할까요?","네 점이 서로 다 이어졌어요. 한 선을 없애면 그 양 끝은 같은 색을 쓸 수 있어요. 지울 선을 골라 고쳐요.",
      s=>{const e=map.e.filter((_,i)=>i!==[-1,0,5][s.opt]);return {...map,e,regions:null,colors:(s.opt===2?[1,2,3,3]:[1,1,2,3]).map(k=>palette[k]),strokes:e.map(([a,b])=>!s.opt&&a===0&&b===1?red:ink)};},
      s=>choose(s,"지우고 다시 칠하기",["그대로","AB 지우기","CD 지우기"]),
      s=>["A와 B의 색이 겹쳐요. 네 점 모두 이웃이라 세 색으로는 안 돼요.","A와 B가 분홍을 같이 써도 돼요.","C와 D가 노랑을 같이 써도 돼요."][s.opt])
  ]);
  return [basic,euler,hamil,tree,planar,color];
})();
