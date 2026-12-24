"use strict";

// 수레의 앞은 +x, 오른쪽은 +y. 두 바퀴와 코의 방향을 함께 돌려요.
SIZE.robot4Cart=[84,84,48];
ART.robot4Cart=(w,d,h,o)=>{
  const a=o.heading||0,c=Math.cos(a),s=Math.sin(a),u=w/84;
  const pt=(i,j,k)=>[w/2+u*(i*c-j*s),d/2+u*(i*s+j*c),k*u];
  const wheel=j=>{
    const ring=(y,r)=>seq(32,i=>pt(r*Math.cos(i*Math.PI/16),y,18+r*Math.sin(i*Math.PI/16)));
    const side=Math.sign(c-s)||1, y=j+5*side;
    return pg(ring(j-5*side,18),MAT.navy[0])+pg(ring(y,18),MAT.navy[2])+pg(ring(y,10),MAT.steel[1])+pg(ring(y,5),MAT.sun[1]);
  };
  const near=c>s?32:-32;
  return wheel(-near)+cyl(w/2,d/2,8*u,26*u,18*u,MAT.navy)+
    cyl(w/2,d/2,26*u,27*u,10*u,mat(o,"sun"))+wheel(near)+
    pg([[27,0],[4,-13],[9,0],[4,13]].map(([i,j])=>pt(i,j,37)),MAT.navy[2],NOL)+
    cyl(...pt(-10,0,36),8*u,9*u,MAT.white)+disc(...pt(-10,0,46),5*u,LED[o.st||"ok"],NOL);
};

const [DIFFDRIVE,ODOM,LOCALIZE,AVOID,BEHAVIOR_]=(()=>{
  const cart=(x,y=0,heading=0,m="sun",w=84)=>part("robot4Cart","bot",x,y,{heading,m,w,d:w,h:w*.58,st:m==="bad"?"bad":"ok"});
  const block=(id,x,y,w,d,h,m)=>part("bar",id,x,y,{w,d,h,m});
  const dot=(id,x,y,tone="acc",r=7,z=1)=>({id,x:x-r,y:y-r,z,w:2*r,d:2*r,h:4,...CYL,tone});
  const wire=(points,tone="acc thick",arrow=0)=>({p:points.map(([x,y])=>[x,y,8]),tone,arrow});
  const scene=(B,W=[],L=[],V=[])=>({B,W,L,V});
  const f=v=>+v.toFixed(2), deg=a=>f(a*180/Math.PI);
  const lesson=(id,title,sub,key,steps,acts={})=>({
    id,title,sub,key,legend:SIM,steps,acts,
    init:()=>({step:0,...Object.fromEntries(steps.map(t=>[t.field,t.initial]))}),
    enter:()=>{},hud:S=>steps[S.step].hud(S),
    goals:[0,2,4,6].map(i=>[steps[i].h,i])
  });
  // 한 번의 계산에서 그림과 풀이, 계기판에 쓸 값을 함께 구해요.
  const step=(n,h,b,field,initial,label,opts,run,r)=>{
    const result=S=>run(S[field],S);
    return {n,h,b:"<p>"+b+"</p>",field,initial,r,k:"직접 해보기",
      hud:S=>result(S)[0].map(([k,v],i)=>[k,String(v),i===1?1:0]),
      c:S=>{
        const v=S[field],control=typeof opts==="function"?opts(S):Array.isArray(opts)?picks(label,field,opts,v):
          range(label,field,v,opts.lo,opts.hi,opts.by,v+opts.unit,opts.lo+opts.unit,opts.hi+opts.unit);
        return ctl(control)+"<p>"+result(S)[1]+"</p>";
      },scene:S=>result(S)[2]};
  };
  const slider=(lo,hi,by,unit)=>({lo,hi,by,unit});

  // 기존 칸 지도와 같은 간격으로 두 후보 경로를 비교해요.
  const grid=(points,mud)=>{
    const B=seq(45,i=>({id:"t"+i,x:i%9*46-207,y:Math.floor(i/9)*46-115,z:0,w:42,d:42,h:5,
      tone:mud&&i>=21&&i<=23?"sun":i===26?"bad":""}));
    B.push({...cart(-186,0,0,"sun",40),z:6});
    return scene(B,[{...wire(points.map(([x,y])=>[46*x,46*y])),over:1}]);
  };
  more(KEEP["path"],{init:{mud:2,trim:1},goals:[["칸마다 다른 비용 더하기",0],["꺾이는 길 다듬기",1]],steps:[
    step("길의 비용","짧은 길이 더 힘들 수도 있어요","진흙을 밟으면 힘이 더 들어요. 한 칸에 드는 힘을 <b>비용</b>으로 적어요. 보통 칸은 1이고 노란 세 칸이 진흙이에요.","mud",2,"진흙 한 칸",slider(1,5,1,""),v=>{
      const a=5+3*v,detour=a>10;
      return [[["직진 비용",a],["우회 비용",10]],"직진은 5 + 3 × "+v+"이에요. "+(detour?"두 칸 더 가도 돌아가는 편이 나아요.":"곧장 가는 편이 나아요."),grid(detour?[[-4,0],[-4,-1],[4,-1],[4,0]]:[[-4,0],[4,0]],true)];
    }),
    step("길 다듬기","빈 곳은 곧게 이어요","운동장을 가로지르듯 꺾인 길을 펴 봐요. 수레 몸이 지날 자리가 비었을 때만 중간 점을 빼요.","trim",1,"빈 바닥에서",["칸 따라","모서리 자르기","바로 잇기"],v=>{
      const p=[[[-4,0],[-2,0],[-2,-2],[2,-2],[2,0],[4,0]],[[-4,0],[-2,-2],[2,-2],[4,0]],[[-4,0],[4,0]]][v];
      const len=p.slice(1).reduce((t,[x,y],i)=>t+Math.hypot(x-p[i][0],y-p[i][1]),0);
      return [[["꺾임",p.length-2+"번"],["길이",f(len)+"칸"]],"처음 길에서 줄인 거리는 "+f(12-len)+"칸이에요. 대각선 길이는 두 변으로 구해요.",grid(p,false)];
    })
  ]});

  // 좌우 바퀴 이동량(cm)으로 원호를 정확히 적분해요. 축 길이는 40cm예요.
  const advance=([x,y,a],l,r)=>{
    const turn=(l-r)/40,mid=a+turn/2,len=(l+r)/2*(turn?Math.sin(turn/2)/(turn/2):1);
    return [x+len*Math.cos(mid),y+len*Math.sin(mid),a+turn];
  };
  const drive=(l,r,t=2,target=null)=>{
    const track=seq(33,i=>advance([-50,0,0],l*t*i/32,r*t*i/32));
    const project=([x,y])=>[x*3,y*3],end=track.at(-1),B=[cart(...project(end),end[2])];
    const W=[wire(track.map(project))];
    for(const sign of [-1,1]){
      W.push(wire(track.map(([x,y,a])=>project([x-sign*20*Math.sin(a),y+sign*20*Math.cos(a)])),sign>0?"sun":"mute"));
    }
    if(target) B.push(dot("target",...project(target),"bad",13));
    return scene(B,W,[],[[-215,-100,0],[215,100,0],...track.map(q=>[...project(q),0])]);
  };
  const speeds=(l,r)=>[["왼쪽",f(l)+"cm/초"],["오른쪽",f(r)+"cm/초"]];
  const diff=lesson("diffdrive","두 바퀴로 돌고 가기","바퀴 사이가 40cm인 수레에 두 줄의 발자국을 남겨 봐요.","차동 구동 회전 반지름 각속도",[
    step("속도 차이","느린 바퀴 쪽으로 휘어요","둘이 손잡고 걸을 때 한쪽이 빨리 걸으면 길이 휘어요. 양쪽 속도를 따로 바꾸는 걸 <b>차동 구동</b>이라고 해요.","right",20,"오른쪽 바퀴",slider(0,60,5,"cm/초"),r=>[speeds(30,r),r===30?"두 자국이 나란해요.":(r<30?"오른쪽":"왼쪽")+" 바퀴가 안쪽으로 짧게 가요.",drive(30,r)]),
    step("제자리 돌기","두 바퀴를 반대로 굴려요","뒤로 도는 바퀴에는 빼기 표시를 해요. 두 속도의 <b>평균</b>이 수레 중심의 전진 속도예요.","spin",1,"두 바퀴",["앞으로","엇갈리게","뒤로"],i=>{
      const l=i===2?-30:30,r=i?-30:30;
      return [speeds(l,r),i===1?"평균은 0이에요. 중심은 그대로 두고 코만 돌아요.":"중심이 초마다 "+(i?"뒤":"앞")+"로 30cm 가요.",drive(l,r,1.5)];
    }),
    step("도는 반지름","바퀴 자국 사이를 재 봐요","중심이 그리는 원의 <b>반지름</b>은 바퀴 간격의 절반에 두 속도의 합을 곱하고 속도 차의 크기로 나눠요.","inner",10,"안쪽 속도",slider(0,40,5,"cm/초"),r=>[[["바깥쪽","40cm/초"],["반지름",r===40?"직선":f(20*(40+r)/(40-r))+"cm"]],r===40?"속도 차가 0이라 곧게 가요.":"20 × "+(40+r)+" ÷ "+(40-r)+"로 구해요.",drive(40,r,3)]),
    step("움직임 계산","한 초에 얼마나 돌아갈까요","왼쪽 속도에서 오른쪽 속도를 빼고 바퀴 간격으로 나누면 초마다 오른쪽으로 도는 각도인 <b>각속도</b>가 나와요.","left",40,"왼쪽 속도",slider(0,60,5,"cm/초"),l=>[[["전진",(l+20)/2+"cm/초"],["회전",f((l-20)/40)+"rad/초"]],"오른쪽은 20cm/초예요. 1초 뒤 "+(l===20?"방향이 같아요.":(l>20?"오른쪽":"왼쪽")+"으로 "+deg(Math.abs(l-20)/40)+"도 돌아요."),drive(l,20,1)]),
    step("거꾸로 풀기","원하는 회전부터 정해요","전진 속도를 30cm/초로 맞춰요. 각속도에 바퀴 간격의 절반을 곱해 왼쪽에 더하고 오른쪽에서 빼요.","omega",.5,"오른쪽 회전",slider(-1,1,.25,"rad/초"),a=>[speeds(30+20*a,30-20*a),"각 바퀴 속도가 평균과 "+Math.abs(20*a)+"cm/초씩 차이 나요.",drive(30+20*a,30-20*a)]),
    step("헛도는 바퀴","같이 돌려도 휠 수 있어요","두 바퀴에 같은 명령을 줬어요. 오른쪽만 얼음 위에서 헛돌면 바닥을 실제로 민 거리는 줄어요.","slip",25,"오른쪽이 헛돈 비율",slider(0,75,5,"%"),v=>[speeds(40,40-.4*v),"바닥에서 잰 속도예요. 2초 뒤 방향 차이는 "+deg(v*.02)+"도예요.",drive(40,40-.4*v)]),
    step("목표점 쫓기","길 위에 다음 점을 찍어요","빨간 점을 지나는 원을 따라가요. 점이 옆으로 치우칠수록 더 꺾고, 조금 간 뒤 다음 <b>목표점</b>을 골라요.","aim",1,"앞 60cm의 점",["왼쪽","가운데","오른쪽"],i=>{
      const y=(i-1)*30,a=60*y/(3600+y*y),t=a?2*Math.atan(y/60)/a:2;
      return [speeds(30+20*a,30-20*a),"전진 속도는 같아요. "+(y?"바깥 바퀴를 더 빨리 굴려요.":"두 바퀴를 똑같이 굴려요."),drive(30+20*a,30-20*a,t*.65,[10,y])];
    })
  ]);

  // 실제 위치와 바퀴 기록을 따로 쌓고, 표지를 만날 때만 기록을 고쳐요.
  const od=(n,l,r,actualL=l,actualR=r,period=0)=>{
    let truth=[0,0,0],est=[0,0,0],B=[],W=[],path=[truth],log=[est];
    for(let i=1;i<=n;i++){
      truth=advance(truth,actualL,actualR);
      est=advance(est,l,r);
      path.push(truth); log.push(est);
      if(period&&i%period===0){
        W.push(wire(log,"sun thick")); B.push(dot("fix"+i,...truth.slice(0,2),"acc",9));
        est=truth; log=[est];
      }
    }
    if(log.length>1) W.push(wire(log,"sun thick"));
    W.unshift(wire(path,"acc thick"));
    const error=Math.hypot(truth[0]-est[0],truth[1]-est[1]);
    B.push(cart(...truth),dot("estimate",est[0],est[1],"sun",10));
    const points=[...path,...W.flatMap(w=>w.p.map(q=>q.slice()))],xs=points.map(q=>q[0]),ys=points.map(q=>q[1]);
    const dx=(Math.min(...xs)+Math.max(...xs))/2,dy=(Math.min(...ys)+Math.max(...ys))/2;
    for(const b of B){ b.x-=dx; b.y-=dy; }
    for(const w of W) for(const p of w.p){p[0]-=dx;p[1]-=dy;}
    return {truth,est,error,view:scene(B,W,[],points.map(([x,y])=>[x-dx,y-dy,0]).concat([[-180,0,0],[180,0,0],[est[0]-dx,est[1]-dy,0]]))};
  };
  const compare=(o,msg)=>[[["기록한 위치","("+f(o.est[0])+", "+f(o.est[1])+")"],["위치 오차",f(o.error)+"cm"]],msg,o.view];
  const odom=lesson("odom","내가 얼마나 갔나","파란 길은 실제 이동, 노란 길은 바퀴 기록이에요. 좌표는 cm로 읽어요.","오도메트리 적분 위치 추정 보정",[
    step("회전과 거리","한 바퀴는 둘레만큼 가요","바퀴에 감은 끈을 풀듯 둘레를 펼쳐요. 지름 10cm인 바퀴가 미끄러지지 않으면 한 바퀴에 10π cm 가요.","rev",6,"회전 수",slider(1,15,1,"바퀴"),v=>{
      const d=10*Math.PI;
      return [[["한 바퀴",f(d)+"cm"],["간 거리",f(v*d)+"cm"]],"둘레를 "+v+"배 해요. 두 길이 포개져요.",od(v,d,d).view];
    }),
    step("위치 쌓기","돌아선 방향으로 더해요","발걸음마다 앞과 옆으로 간 몫을 나눠 더해요. 바퀴로 위치를 쌓는 <b>오도메트리</b>예요. 오른쪽을 양수로 세요.","ticks",5,"왼쪽 40cm · 오른쪽 30cm씩",slider(1,12,1,"번"),v=>{
      const o=od(v,40,30);
      return compare(o,"처음 앞쪽이 첫 좌표예요. 지금은 오른쪽으로 "+deg(o.est[2])+"도 돌았어요.");
    }),
    step("작은 차이","한 번에 1cm씩 더 센다면","실제로는 양쪽이 30cm씩 가요. 기록에는 양쪽 다 31cm로 찍혀요. 한쪽으로 치우친 오차가 계속 더해져요.","count",8,"기록 횟수",slider(1,18,1,"번"),n=>compare(od(n,31,31,30,30),"실제 "+30*n+"cm보다 "+n+"cm 더 갔다고 믿어요.")),
    step("바퀴 크기","한쪽 지름을 잘못 알면요","둘 다 지름이 10cm라고 적었어요. 실제 오른쪽 지름만 바꿔서 양쪽을 열 바퀴씩 돌려 봐요.","diam",9,"실제 오른쪽 지름",slider(8,12,.5,"cm"),v=>compare(od(10,10*Math.PI,10*Math.PI,10*Math.PI,v*Math.PI),v===10?"두 자국이 일치해요.":(v<10?"오른쪽":"왼쪽")+"으로 휘었는데 기록은 직선이에요.")),
    step("표지로 고치기","아는 곳에서 다시 맞춰요","왼쪽이 실제로는 2cm씩 더 가요. 파란 표지를 읽을 때마다 위치와 방향을 정확히 안다고 가정해 기록을 고쳐요.","fix",1,"11걸음 동안 표지 읽기",["안 읽기","5걸음마다","2걸음마다"],i=>compare(od(11,30,30,32,30,[0,5,2][i]),i?"마지막 표지 뒤에도 오차는 다시 생겨요.":"방향 오차까지 계속 쌓여요.")),
    step("멀리 가 보기","방향 오차가 옆으로 번져요","한 걸음에 왼쪽은 31cm, 오른쪽은 30cm 가요. 양쪽을 30cm로 기록하면 걸음 수가 두 배일 때 오차도 두 배일까요?","long",1,"걸음 수",["5걸음","10걸음","20걸음"],i=>{
      const n=5*2**i,o=od(n,30,30,31,30);
      return compare(o,"5걸음 때와 비교하면 위치 오차는 "+f(o.error/od(5,30,30,31,30).error)+"배예요.");
    }),
    step("미끄러운 바닥","회전만으로 놓치는 거리","양쪽이 함께 헛돌아요. 바퀴는 4m만큼 돌았어요. 벽까지의 거리를 따로 재면 헛돈 걸 알아챌 수 있어요.","ice",30,"헛돈 비율",slider(0,80,10,"%"),v=>compare(od(10,40,40,40-.4*v,40-.4*v),"실제로 "+(400-4*v)+"cm 갔어요. 양쪽 손실이 같아 방향은 그대로예요."))
  ]);

  // 8칸 순환 복도. 점 하나가 위치 후보 하나예요.
  SIZE.robot4Dots=[58,112,8];
  ART.robot4Dots=(w,d,h,o)=>seq(o.count,i=>disc(6+i%6*9,6+Math.floor(i/6)*8,6,3.3,MAT[o.m][1],NOL)).join("");
  const doors=[1,0,0,1,0,0,1,0],N=72;
  const uniform=()=>seq(N,i=>i%8);
  const observe=(points,match)=>points.map(j=>match(j)?9:1);
  const sample=(points,weights,rand)=>{
    const total=weights.reduce((a,b)=>a+b,0);
    return seq(N,()=>{
      let t=rand()*total;
      return points[weights.findIndex(v=>(t-=v)<0)];
    });
  };
  const corridor=(points,msg,weights=null,me=null)=>{
    const count=seq(8,j=>points.filter(v=>v===j).length);
    const mass=seq(8,j=>points.reduce((t,v,i)=>t+(v===j?(weights?.[i]??1):0),0));
    const top=Math.max(...mass),B=[],x=j=>70*j-245;
    for(let j=0;j<8;j++){
      B.push(block("door"+j,x(j),-80,66,12,76,doors[j]?"sun":"steel"),
        {id:"floor"+j,x:x(j)-33,y:-55,z:0,w:66,d:44,h:5,top:String(j+1)},
        part("robot4Dots","dots"+j,x(j),me===null?63:126,{count:count[j],m:mass[j]===top?"acc":"off"}));
    }
    if(me!==null) B.push(cart(x(me),36,0,"sun",45));
    const best=mass.flatMap((v,j)=>v===top?[j+1]:[]);
    return [[["가장 유력",best.length>3?best.length+"칸 동률":best.join("·")+"번"],["그중 한 칸",pct(top/mass.reduce((a,b)=>a+b))]],msg,scene(B)];
  };
  const local=lesson("localize","지금 어디일까","노란 문이 있는 복도예요. 8번 다음은 다시 1번이고, 파란 점은 가장 유력한 칸에 있어요.","입자 필터 확률 가중치 재표본화 납치",[
    step("믿음의 점","점마다 자리를 하나 맡겨요","지도에 압정을 꽂듯 후보 위치에 <b>입자</b>를 놓아요. 같은 무게라면 점이 많은 칸일수록 그곳에 있을 가능성이 커요.","spread",0,"처음 단서",["없어요","1번 또는 4번","4번으로 확인"],i=>corridor(i?seq(N,k=>i===2?3:k%2*3):uniform(),"점 72개를 "+[8,2,1][i]+"곳에 나눴어요.")),
    step("센서와 대조","보인 것과 맞는 점을 찾아요","처음엔 칸마다 아홉 점이에요. 센서가 맞을 확률을 90%로 놓고 관측과 맞는 점에 9, 다른 점에 1의 <b>무게</b>를 줘요.","see",0,"센서에 잡힌 것",["문","벽"],i=>{
      const p=uniform();return corridor(p,"점 수는 그대로예요. 각 칸의 무게를 전체 무게로 나눠요.",observe(p,j=>doors[j]===1-i));
    }),
    step("다시 뽑기","무거운 점에 기회를 더 줘요","문을 봤어요. 무게에 따라 제비를 뽑고 뽑은 제비를 다시 넣어요. 그렇게 뽑은 새 점 72개는 무게가 같아요.","draw",0,"추첨",["뽑기 전","첫 추첨","다른 추첨"],i=>{
      const p=uniform(),w=observe(p,j=>doors[j]);
      const q=i?sample(p,w,rng(i)):p;
      return corridor(q,"문 앞에 있는 점은 "+q.filter(j=>doors[j]).length+"개예요.",i?null:w);
    }),
    step("점도 이동","걸음이 불확실하면 퍼져요","4번에서 출발해요. 한 칸 갈 확률은 80%, 제자리와 두 칸 갈 확률은 각각 10%로 놓고 점마다 따로 움직여요.","moveN",1,"이동 명령",slider(0,6,1,"번"),n=>{
      const rand=rng(42);let p=seq(N,()=>3);
      for(let k=0;k<n;k++)p=p.map(j=>{const u=rand();return (j+(u<.1?0:u<.9?1:2))%8;});
      return corridor(p,"점이 있는 칸은 "+new Set(p).size+"곳이에요.");
    }),
    step("닮은 복도","이어지는 풍경을 비교해요","문 앞에서 시작해 한 칸씩 가며 문, 벽, 벽, 문 순서로 봤어요. 이번에는 센서와 걸음이 정확해요.","views",1,"본 장면 수",slider(1,4,1,"개"),n=>{
      const starts=[0,3,6].filter(j=>seq(n,k=>doors[(j+k)%8]===doors[k]).every(Boolean));
      return corridor(seq(N,k=>(starts[k%starts.length]+n-1)%8),"처음 자리는 "+starts.map(j=>j+1).join("번, ")+"번이 가능해요. 점은 현재 자리예요.");
    }),
    step("옮겨진 수레","후보에 진짜 자리가 없다면","누가 수레를 2번에서 7번으로 들고 옮겼어요. 이걸 <b>납치된 로봇 문제</b>라고 해요. 멈춰서 후보를 다시 펼쳐 봐요.","lost",0,"문을 본 뒤",["기존 점만","새 점 섞기","전체에 다시"],i=>{
      const p=uniform().map((j,k)=>k<[72,48,0][i]?1:j);
      return corridor(sample(p,observe(p,j=>doors[j]),rng(8)),i?"7번도 후보에 들어와요. 문 하나로는 확정할 수 없어요.":"2번 점만 다시 뽑아서는 7번을 찾지 못해요.",null,6);
    }),
    step("돌아보기","몸을 돌려 다른 단서를 봐요","7번에 선 수레가 문을 봤어요. 반대편에는 7번에만 빨간 표지가 있어요. 방향을 바꿔 관측할 때마다 점을 다시 뽑아요.","scan",1,"관측 순서",["시작","문 확인","반대편 확인"],n=>{
      let p=uniform();const rand=rng(18);
      for(let k=0;k<n;k++)p=sample(p,observe(p,j=>k?j===6:doors[j]),rand);
      const out=corridor(p,"7번에 모인 점은 "+p.filter(j=>j===6).length+"개예요. 센서가 틀릴 수도 있어요.",null,6);
      out[2].B.at(-1).heading=n===2?Math.PI/2:-Math.PI/2;
      out[2].B.push(block("mark",175,204,36,12,36,"bad"));return out;
    })
  ]);

  const pack=(x,y=0,id="box")=>part("pack",id,x,y,{w:62,d:62,h:58});
  // v는 m/s, 반응 0.3초, 감속도 1m/s²인 평지 모형이에요.
  const stop=v=>.3*v+v*v/2;
  const brakeView=(v,limit=3)=>{
    const d=stop(v),x=-210,scale=120;
    const B=[cart(x-40,0,0,d>=limit?"bad":"sun"),pack(x+limit*scale+31),
      block("delay",x+18*v,64,36*v,32,10,"sun"),
      block("brake",x+36*v+30*v*v,64,60*v*v,32,10,"acc")];
    return scene(B,[],[under(B[2],"반응"),above(B[3],"제동",{dy:-52})],[[-300,0,0],[250,0,0]]);
  };
  const avoid=lesson("avoid","갑자기 나타난 것 피하기","상자 앞에서 멈출 거리와 돌아갈 공간을 따져 봐요.","정지 거리 반발력 장애물 경로 재계획",[
    step("멈출 거리","브레이크를 걸어도 더 가요","자전거처럼 반응하는 동안 간 거리와 제동 거리를 더해요. 이 모형은 0.3초 뒤부터 초마다 속도가 1m/초씩 줄어요.","speed",1,"속도",slider(.5,2,.1,"m/초"),v=>[[["반응",f(.3*v)+"m"],["정지 거리",f(stop(v))+"m"]],"파란 제동 거리는 속도의 제곱을 2로 나눈 "+f(v*v/2)+"m예요.",brakeView(v)],"바닥과 짐에 따라 달라져요. 여기서 구한 값으로 실제 안전 거리를 정할 수 없어요."),
    step("밀어내기","가까울수록 세게 밀어요","상자 주변에 보이지 않는 용수철을 둔 셈이에요. 피할 방향을 정하는 <b>반발력</b> 점수를 거리의 제곱에 반비례하게 줘요.","dist",2,"상자 거리",slider(1,4,.5,"m"),d=>{
      const score=16/d**2;
      return [[["거리",d+"m"],["밀기 점수",f(score)]],"거리가 두 배면 빨간 화살표 길이는 ¼이 돼요.",scene([cart(-50),pack(-50+d*85)],[wire([[-95,0],[-95-12*score,0]],"bad thick",1)],[ ],[[-300,0,0],[320,0,0]])];
    }),
    step("길목에 갇힘","두 힘이 서로 지워져요","목표가 당기는 힘과 벽이 미는 힘이 같아요. 이 자리만 보고 정하면 목표에 닿지 못해도 멈춰요.","trap",0,"길 찾기",["힘만 합치기","지도 펼치기"],i=>[[["앞으로","5점"],["뒤로","5점"]],i?"벽 끝을 지나는 중간 목표를 새로 잡아요.":"합이 0이라 나아갈 방향이 없어요.",scene([cart(-100),block("wall",50,0,26,190,55,"steel"),dot("goal",220,0,"sun",15)],i?[wire([[-100,0],[-100,-165],[220,-165],[220,0]],"acc thick",1)]:[wire([[-145,0],[-235,0]],"bad thick",1),wire([[-55,0],[35,0]],"acc thick",1)])]),
    step("움직이는 짐","같은 때에 길이 겹칠까요","수레는 2초 뒤 교차점에 닿아요. 옆에서 오는 짐도 그때 닿는지, 두 물체의 중심을 점으로 놓고 비교해요.","cross",2,"짐이 닿는 시간",slider(1,4,1,"초"),t=>[[["수레","2초"],["도착 차이",Math.abs(t-2)+"초"]],t===2?"같은 때에 만나요. 수레를 먼저 멈춰요.":"중심이 닿는 때는 달라요. 짐의 크기와 속도 변화도 살펴야 해요.",scene([cart(-180),pack(0,-50*t),dot("meet",0,0,t===2?"bad":"sun",12)],[wire([[-135,0],[0,0],[180,0]],"acc",1),wire([[0,-50*t+32],[0,120]],"sun",1)])]),
    step("틈 너비","양옆에 여유를 남겨요","수레 폭은 50cm예요. 이 연습에서는 양쪽에 10cm씩 남겨야 지나갈 후보로 골라요.","gapWidth",60,"벽 사이",slider(40,110,5,"cm"),g=>[[["필요한 폭","70cm"],["남는 폭",g-70+"cm"]],g>=70?"폭 조건에 맞아요. 꺾어 들어갈 자리도 확인해요.":"여유까지 넣으면 "+(70-g)+"cm 부족해요.",scene([cart(-160,0,0,g<70?"bad":"sun",100),...[-1,1].map(j=>block("wall"+j,50,j*(g+40),100,80,72,"steel"))],[wire([[-100,0],[g<70?-30:190,0]],"acc",1)])]),
    step("미리 줄이기","보이는 거리 안에 설까요","모퉁이 너머는 보이지 않아요. 앞이 1.5m만 보일 때 속도를 바꿔 앞서 구한 정지 거리와 비교해요.","slow",1.6,"속도",slider(.5,2,.1,"m/초"),v=>[[["시야","1.5m"],["정지 거리",f(stop(v))+"m"]],stop(v)>=1.5?"여유가 없어요. 모퉁이 전에 속도를 줄여요.":"모형에서 남는 거리는 "+f(1.5-stop(v))+"m예요.",brakeView(v,1.5)]),
    step("길 다시 찾기","피한 뒤 위치부터 확인해요","상자를 피해 옆길로 왔는데 지도와 풍경이 달라요. 멈춰서 표지를 맞춰 본 뒤 현재 자리에서 길을 다시 그려요.","recover",0,"확인한 것",["위치 모름","표지 일치","새 길 확인"],i=>[[["위치",i?"확인":"불확실"],["계획",i===2?"우회":"정지"]],["예전 길로 바로 돌아가지 않아요.","표지로 위치를 고쳤어요. 길은 아직 확인 전이에요.","빈 길을 확인한 뒤에만 다시 움직여요."][i],scene([cart(-130,110,0,i===2?"sun":"bad"),pack(0),block("sign",-210,-80,40,18,90,i?"acc":"steel"),dot("goal",180,0,"sun",12)],[wire([[-180,0],[180,0]],"mute"),i===2?wire([[-130,110],[180,110],[180,0]],"acc",1):wire([[-130,110],[-210,-80]],i?"acc":"mute")])])
  ]);

  const work=(state,person=0,blocked=false)=>{
    const stopNow=state==="안전 정지",bot=cart(0,0,state==="복귀"?Math.PI:0,stopNow?"bad":"sun");
    const home=part("pad","dock",-200,0,{w:110,d:100,h:16,m:state==="충전"?"green":"steel"});
    const box=pack(210),B=[bot,home,box],W=[];
    if(blocked)B.push(block("barrier",105,0,28,140,54,"navy"));
    if(person)B.push(part("person","human",65+person*65,110,{m:"bad",h:84}));
    if(state==="충전"){bot.x=-242;bot.z=16;}
    if(state==="복귀"||state==="운반")W.push(link(bot,state==="복귀"?home:box,{flow:go2()}));
    return scene(B,W,[above(bot,state,{dy:-45}),under(home,"충전대"),under(box,"짐")]);
  };
  const stateResult=(event,state,msg,person,blocked)=>[[["신호",event],["상태",state]],msg,work(state,person,blocked)];
  const states=["대기","운반","복귀","충전"];
  const behavior=lesson("behavior","해야 할 일 정하기","한 번에 한 가지 일을 고르고, 위험 신호가 오면 먼저 멈춰요.","상태도 전이 우선순위 안전 정지",[
    step("일 나누기","지금 하는 일에 이름을 붙여요","신호등 색마다 할 일이 다르듯 수레도 지금 하는 일을 <b>상태</b>로 나눠요. 상태를 고르면 바퀴 명령이 정해져요.","job",0,"상태",states,i=>stateResult(["없음","주문","완료","도착"][i],states[i],["서서 주문을 기다려요.","짐 쪽으로 가요.","충전대로 돌아가요.","충전대에 멈춰 전기를 받아요."][i])),
    step("바꾸는 조건","주문만 오면 출발할까요","대기에서 운반으로 넘어가는 <b>전이 조건</b>을 정해요. 주문과 출발 확인이 둘 다 있어야 해요.","ready",1,"들어온 신호",["없음","주문만","주문과 확인"],i=>stateResult(i===2?"둘 다":"미충족",i===2?"운반":"대기",["주문을 기다려요.","출발해도 되는지 확인할 때까지 서요.","두 조건이 맞아서 운반을 시작해요."][i])),
    step("배터리","돌아올 몫을 남겨요","이번 운반에 15%, 돌아가는 데 10%, 여유로 5%를 잡았어요. 길과 주변은 확인했어요.","battery",25,"남은 전지",slider(15,60,5,"%"),v=>stateResult(v+"%",v<30?"복귀":"운반",v<30?"30%가 안 돼요. 먼저 돌아가 충전해요.":"필요한 30%를 확보했어요. 운반을 맡아요.")),
    step("길이 막히면","돌아갈 길도 살펴요","짐으로 가는 길에 상자가 쓰러졌어요. 먼저 멈추고 돌아갈 길과 주변이 비었는지 확인해요.","back",0,"복귀 경로",["모름","막힘","비었음"],i=>stateResult("앞 막힘",i===2?"복귀":"대기",i===2?"확인한 길로 충전대에 돌아가요.":"뒤로 바로 움직이지 않고 도움을 기다려요.",0,true)),
    step("사람과 거리","사람도 다가올 수 있어요","연습용 모형에서 수레는 서기까지 0.8초에 0.4m 가요. 사람이 초당 1m 다가오는 거리와 여유 0.3m를 더해요.","human",1,"사람까지",slider(.5,3,.25,"m"),d=>{
      const zone=.4+.8*1+.3;
      return [[["예시 구역",zone+"m"],["거리",d+"m"]],"0.4 + 0.8 + 0.3 = 1.5m예요. "+(d<=zone?"구역 안이나 경계라 멈춰요.":"구역 밖이어도 출발 전 확인해요."),work(d<=zone?"안전 정지":"대기",d)];
    },"그림은 상황을 단순화했어요. 실제 보호 구역은 장비와 현장의 위험을 따로 평가해 정해요."),
    step("먼저 멈추기","여러 신호가 겹치면요","충전이 급해도 사람이 가까이 오거나 보호 센서에 이상이 생기면 <b>안전 정지</b>를 먼저 선택해요.","alarm",1,"전지 부족과 함께",["길 확인","사람 접근","센서 이상"],i=>stateResult(["복귀 가능","사람","센서"][i],i?"안전 정지":"복귀",i?"복귀 명령을 보류해요. 원인을 확인하기 전까지 멈춰요.":"사람이 없고 길과 센서도 확인해 복귀해요.",i===1?1:0)),
    step("상태도 짜기","일 순서를 직접 이어요","대기부터 충전까지 <b>상태도</b>를 이어요. 도중에 사람 접근도 눌러 보세요.","order",0,"",S=>picks("다음 상태","order",["운반","복귀","충전"],S.order)+GAP+act("append","잇기")+act("halt","사람 접근",1)+act("clearPlan","초기화",1),(_,S)=>{
      const k=S.plan||0,state=S.halted?"안전 정지":states[k],out=stateResult(k+"/3",state,S.halted?"사람 곁에서는 멈춰요. 사람이 떠나도 확인 없이 다시 출발하지 않아요.":S.wrong?"운반을 마치고 복귀한 뒤 충전대에서 충전해요.":states.slice(0,k+1).join(" → ")+(k===3?". 사람 접근을 눌러 보세요.":" 다음 일을 이어요."),S.halted?1:0);
      const nodes=states.map((s,i)=>({id:"node"+i,x:i*145-275,y:-185,z:0,w:104,d:48,h:42,face:s,tone:i<=k?"acc":"ghost thin"}));
      out[2].B.push(...nodes);for(let i=0;i<k;i++)out[2].W.push(link(nodes[i],nodes[i+1],{arrow:1,tone:"acc"}));
      return out;
    })
  ],{
    append:S=>{if(S.halted||S.plan===3)return; S.wrong=S.order!==(S.plan||0);if(!S.wrong)S.plan=S.order+1;},
    halt:S=>{S.halted=true;},clearPlan:S=>{S.plan=S.order=0;S.halted=S.wrong=false;}
  });
  return [diff,odom,local,avoid,behavior];
})();
