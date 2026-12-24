"use strict";

SIZE.organic1Atom=[44,44,44];
ART.organic1Atom=(w,d,h,o)=>{
  const [u,v]=P(w/2,d/2,h/2), r=w/2;
  const [rim,body,light,ink]={
    carbon:["#132644","#294666","#456589","white"],
    hydrogen:["#758eac","#d7e6f4","#f7fbff","#243d61"],
    gold:["#945018","#f6ad32","#ffda72","#4b300e"],
    blue:["#124695","#2164bf","#448bf0","white"]
  }[o.paint];
  const circle=(a,b,k,c)=>'<circle cx="'+a+'" cy="'+b+'" r="'+k+'" style="stroke:none;fill:'+c+'"/>';
  return '<g transform="translate('+u+' '+v+')">'+circle(0,0,r,rim)+circle(0,-.04*r,.92*r,body)+
    circle(-.08*r,-.16*r,.77*r,light)+circle(-.42*r,-.56*r,.14*r,"#ffffff99")+
    '<text y="0" style="text-anchor:middle;font-weight:800;font-size:'+r*(o.mark.length>1?.78:1.06)+'px;stroke:none;fill:'+ink+'">'+o.mark+'</text></g>';
};

const [DRAW,ALKANE,UNSAT,RING]=(()=>{
  const names=" 메테인 에테인 프로페인 뷰테인 펜테인 헥세인 헵테인 옥테인 노네인 데케인".split(" ");
  const sub=n=>n===1?"":String(n).replace(/\d/g,d=>"₀₁₂₃₄₅₆₇₈₉"[d]);
  const formula=(n,h=2*n+2)=>"C"+sub(n)+"H"+sub(h);
  const pos=([u,v])=>[u/(2*C),-u/(2*C),v];
  const chain=(n,gap=Math.min(136,510/(n-1)))=>seq(n,i=>[(i-(n-1)/2)*gap,(i%2-.5)*gap*.56]);
  const bonds=n=>seq(n-1,i=>[i,i+1]);
  const loop=(n,r=137)=>seq(n,i=>[r*Math.cos(i*2*Math.PI/n),r*Math.sin(i*2*Math.PI/n)]);
  const closed=n=>[...bonds(n),[n-1,0]];
  const hyd=(p,e)=>p.map((_,i)=>4-e.reduce((s,[a,b,k=1])=>s+(a===i||b===i?k:0),0));
  const total=a=>a.reduce((s,v)=>s+v,0);
  const combine=(...a)=>({B:a.flatMap(s=>s.B),W:a.flatMap(s=>s.W)});
  // 화면에 놓인 탄소 좌표와 결합 차수로 원자마다 남는 자리를 구해요.
  function model(p,e=bonds(p.length),o={}){
    const B=[],W=[], hs=hyd(p,e), prefix=o.prefix||"mol";
    function atom(id,q,mark,paint,size,hit){
      const [a,b,c]=pos(q);
      B.push(part("organic1Atom",prefix+id,a,b,{z:c-size/2,w:size,d:size,h:size,mark,paint,hit}));
    }
    const stick=(a,b,tone)=>W.push({p:[pos(a),pos(b)],tone});
    e.forEach(([a,b,k=1],i)=>{
      const [x,y]=p[a], [u,v]=p[b], len=Math.hypot(u-x,v-y);
      for(let j=0;j<k;j++){
        const t=(j-(k-1)/2)*14/len, dx=(y-v)*t,dy=(u-x)*t;
        stick([x+dx,y+dy],[u+dx,v+dy],(o.hot?.includes(i)?"sun":k>1?"acc":"solid")+" thick");
      }
    });
    p.forEach(([x,y],i)=>{
      const focus=o.focus===i, label=o.labels?.[i], size=o.size||48;
      if(!o.lineOnly||focus||label) atom("c"+i,[x,y],label??"C",focus?"gold":o.blue?.includes(i)?"blue":"carbon",size,o.select?[o.select,i]:undefined);
      if(!o.full&&! (o.local&&focus)) return;
      // 결합 사이의 가장 넓은 틈에 수소를 나눠 놓아요.
      const angles=[];
      for(const [a,b] of e) if(a===i||b===i){
        const [u,v]=p[a===i?b:a];
        angles.push(Math.atan2(v-y,u-x));
      }
      angles.sort((a,b)=>a-b);
      const gaps=angles.map((a,j)=>(angles[j+1]??angles[0]+2*Math.PI)-a);
      const best=gaps.indexOf(Math.max(...gaps));
      for(let j=0;j<hs[i];j++){
        const t=angles.length?angles[best]+gaps[best]*(j+1)/(hs[i]+1):j*Math.PI/2;
        const len=o.arm||size*1.55, q=[x+len*Math.cos(t),y+len*Math.sin(t)];
        stick([x,y],q,"acc");
        atom("h"+i+"_"+j,q,"H","hydrogen",size*.68);
      }
    });
    return {B,W};
  }
  const branch=(n,i,g=108)=>{
    const p=chain(n,g),e=bonds(n);
    p.push([p[i][0],p[i][1]+(i%2?g:-g)]);
    e.push([i,n]);
    return {p,e};
  };
  const branched=(n,i,o,g)=>{const {p,e}=branch(n,i,g);return model(p,e,o);};
  const rowHud=(a,b,c,d)=>[[a,b], [c,d,1]];
  const choose=(S,k,title,opts)=>picks(title,k,opts,S[k]);
  const slide=(S,k,title,a,b,unit="개")=>range(title,k,S[k],a,b,1,S[k]+unit,a+unit,b+unit);
  const answer=(v,t)=>v<0?"먼저 하나를 골라 보세요.":v===t?"맞아요! ":"다시 살펴봐요. ";
  const step=(n,h,b,scene,hud,controls,note,r)=>({n,h,b:"<p>"+b+"</p>",scene,hud,k:controls?"직접 해보기":"개념",
    ...(controls?{c:S=>ctl(controls(S))+"<p>"+note(S)+"</p>"}:{}),r});
  function lesson(id,title,sub,key,defaults,steps){
    return {id,title,sub,key,legend:SIM+" 결합 길이와 각도는 보기 쉽게 그렸어요.",
      init:()=>({step:0,...defaults}),enter:S=>Object.assign(S,defaults),acts:{},
      goals:steps.map((s,i)=>[s.n,i]),hud:S=>steps[S.step].hud(S),steps};
  }

  more(KEEP["carbon"],{init:{lengthC:3,site:0},goals:[["사슬 늘리기",0],["가지의 네 팔",1]],steps:[
    step("한 칸 더","탄소 하나를 더 붙이면요?",
      "기차에 객차를 달듯 사슬 끝에 탄소를 붙여요. 원래 끝의 수소 하나를 빼고 그 자리에 <b>CH₃</b>를 붙여요.",
      S=>model(chain(S.lengthC,112),undefined,{focus:S.lengthC-1,full:true,size:38}),
      S=>rowHud("분자식",formula(S.lengthC),"수소",2*S.lengthC+2+"개"),
      S=>slide(S,"lengthC","사슬의 탄소",2,5),
      S=>"탄소를 하나 늘릴 때마다 수소는 3 − 1 = 2개씩 늘어요. 지금은 2 × "+S.lengthC+" + 2개예요."),
    step("네 갈래","수소가 없는 탄소도 있어요",
      "네 갈래 길이 만나는 점도 탄소 하나예요. 가운데와 끝을 번갈아 짚어 남은 팔을 세어 봐요.",
      S=>model([[0,0],[-150,0],[150,0],[0,126],[0,-126]],seq(4,i=>[0,i+1]),{focus:S.site,local:true,select:"site",arm:68}),
      S=>rowHud("탄소 이웃",S.site?1:4,"붙은 수소",S.site?3:0),
      S=>choose(S,"site","노란 탄소",["가운데","왼쪽","오른쪽","위","아래"]),
      S=>S.site?"끝에서는 팔 하나만 탄소에 써서 수소 셋이 붙어요.":"네 팔로 탄소 넷을 잡아 수소가 붙을 자리가 없어요.")
  ]});

  const star=[[0,0],[-124,0],[124,0],[0,116],[0,-116]];
  const five=S=>S.shape===2?model(star,seq(4,i=>[0,i+1]),{focus:0}):
    S.shape?branched(4,1,{focus:1}):model(chain(5));
  const shapes=["한 줄","가지 하나","네 갈래"];
  const bp=[36.1,27.8,9.5];
  more(KEEP["isomers"],{init:{shape:0,guess:-1,wet:0},goals:[["다섯 탄소의 골격",0],["가지와 끓는점",1],["물과 만나는 곳",2]],steps:[
    step("골격 찾기","C₅H₁₂는 몇 가지일까요?",
      "가장 긴 줄에 탄소 다섯, 넷, 셋을 놓고 남은 탄소를 붙여 봐요. 뒤집어서 같은 그림은 한 번만 세요.",
      five,S=>rowHud("가장 긴 줄",5-S.shape+"개","줄 밖의 탄소",S.shape+"개"),
      S=>choose(S,"shape","이어 보기",shapes)+choose(S,"guess","서로 다른 골격 수",["2개","3개","4개"]),
      S=>answer(S.guess,1)+(S.guess<0?"":"네 칸짜리 줄의 둘째와 셋째에 붙인 그림은 서로 같아요.")),
    step("가지와 열","어느 모양이 먼저 끓을까요?",
      "길쭉한 연필 두 자루처럼 긴 사슬끼리는 넓게 맞닿을 수 있어요. 같은 분자식에서 가지를 늘려 봐요.",
      five,S=>rowHud("분자식","C₅H₁₂","끓는점",bp[S.shape]+" °C"),
      S=>choose(S,"shape","펜테인의 세 골격",shapes),
      S=>"한 줄보다 끓는점이 "+(S.shape?(bp[0]-bp[S.shape]).toFixed(1)+" °C 낮아요.":"낮은 모양을 찾아보세요.")),
    step("물과 닿기","물은 어느 곳을 잡을까요?",
      "물 분자를 가까이 가져와요. 에탄올의 <b>–OH</b>와 물 사이에는 수소 결합이 생길 수 있어요.",
      S=>{
        const sc=model([[-210,0],[-90,60],[30,0]],undefined,{labels:["CH₃","CH₂",S.wet?"OH":"CH₃"],focus:2,size:74});
        const water=model([[209,0],[268,61],[268,-61]],[[0,1],[0,2]],{prefix:"water",labels:["O","H","H"],blue:[0]});
        if(S.wet)sc.W.push([pos([30,0]),pos([209,0])]);
        return combine(sc,water);
      },S=>rowHud("물과 닿는 끝",S.wet?"–OH":"–CH₃","물과 수소 결합",S.wet?"가능":"없음"),
      S=>choose(S,"wet","물 옆에 놓기",["프로페인","에탄올"]),
      S=>S.wet?"점선은 –OH의 수소와 물의 산소 사이의 끌림이에요.":"탄소와 수소뿐인 프로페인은 물에 잘 녹지 않아요.",
      "두 물질은 이성질체가 아니에요. 여기서는 물에 닿는 부분을 비교해요.")
  ]});

  const view=S=>choose(S,"view","표시 방법",["선만","탄소","수소까지"]);
  const style=S=>({lineOnly:S.view===0,full:S.view===2,size:36});
  const count5=hyd(branch(4,1).p,branch(4,1).e);
  const draw=lesson("skeleton","선 그림 읽고 쓰기","점에서 출발해 생략한 수소까지 되찾아요.",
    "선 구조식 골격식 탄소 수 분자식 곁가지",{view:0,num:4,guess:-1,site:1,lines:2,side:0},[
    step("선의 약속","공을 지우면 선이 남아요",
      "지하철 노선도에서 역 이름을 가린 것처럼, <b>골격식</b>에서는 탄소와 그 탄소에 붙은 수소를 생략해요.",
      S=>model(chain(4),undefined,style(S)),S=>rowHud("탄소 사이 선",3,"보이는 공",[0,4,14][S.view]),
      view,S=>["선만 남아도 양 끝에 탄소가 있어요.","꺾이는 두 곳에도 공이 하나씩 있어요.","작은 흰 공 열 개가 수소예요."][S.view]),
    step("꼭짓점","꺾인 곳만 세면 둘이 모자라요",
      "연필을 떼지 않고 그은 한 줄이에요. 끝점 둘과 중간에 꺾인 점을 합쳐 보세요.",
      S=>model(chain(S.num+1),undefined,{lineOnly:S.guess<0,size:38}),
      S=>rowHud("선분",S.num+"개","탄소",S.guess<0?"?":S.num+1+"개"),
      S=>slide(S,"num","선분 수",2,6)+choose(S,"guess","탄소는 선분보다",["하나 적어요","같아요","하나 많아요"]),
      S=>answer(S.guess,2)+(S.guess<0?"":"출발점 하나에 선마다 도착점이 하나씩 더해져요.")),
    step("숨은 수소","갈림길에 수소가 몇 개일까요?",
      "노란 탄소에서 나가는 선을 세고 네 개에서 빼요. 아래에서 짚을 곳을 바꿔 보세요.",
      S=>branched(4,1,{focus:S.site,local:true,lineOnly:true,size:40}),
      S=>rowHud("뻗은 선",4-count5[S.site],"수소",count5[S.site]+"개"),
      S=>choose(S,"site","탄소 위치",["왼쪽 끝","갈림길","안쪽","오른쪽 끝","가지 끝"]),
      S=>"수소는 4 − "+(4-count5[S.site])+" = "+count5[S.site]+"개예요."),
    step("식 만들기","양 끝과 안쪽을 따로 더해요",
      "가지 없는 사슬에서 끝은 CH₃, 안쪽은 CH₂예요. 아래 숫자는 바로 앞 원자의 개수를 뜻해요.",
      S=>model(chain(S.num),undefined,{labels:seq(S.num,i=>i&&i<S.num-1?"CH₂":"CH₃"),size:68,blue:[0,S.num-1]}),
      S=>rowHud("안쪽 탄소",S.num-2,"분자식",formula(S.num)),
      S=>slide(S,"num","탄소 수",2,6),
      S=>"수소는 3 × 2 + 2 × "+(S.num-2)+" = "+(2*S.num+2)+"개예요."),
    step("거꾸로 그리기","C₆H₁₄를 한 줄로 그려요",
      "첫 점에서 출발해 한 번에 선 하나씩 그어 보세요. 탄소 여섯 개가 되면 멈춰요.",
      S=>model(chain(S.lines+1),undefined,{lineOnly:true,focus:S.lines,size:36}),
      S=>rowHud("목표","C₆H₁₄","내 그림",formula(S.lines+1)),
      S=>slide(S,"lines","그은 선",1,7,"개"),
      S=>S.lines===5?"맞아요! 끝점 둘과 꺾인 점 넷이에요.":S.lines<5?"선을 "+(5-S.lines)+"개 더 그어 보세요.":"선을 "+(S.lines-5)+"개 지워 보세요."),
    step("곁가지","선을 하나 더 뻗어 봐요",
      "큰 줄에서 옆으로 나온 짧은 줄을 <b>곁가지</b>라고 해요. 갈림길의 탄소를 두 번 세지 않도록 조심해요.",
      S=>S.side?branched(5,S.side,{lineOnly:true,focus:S.side,hot:[4]}):model(chain(5),undefined,{lineOnly:true}),
      S=>rowHud("큰 줄",5,"전체 탄소",S.side?6:5),
      S=>choose(S,"side","가지 붙일 곳",["없음","왼쪽 둘째","왼쪽 셋째"]),
      S=>S.side?"노란 선의 새 끝점 하나만 더해요.":"선 네 개로 탄소 다섯 개를 그렸어요."),
    step("모형 대조","같은 골격을 위아래로 맞춰요",
      "위에는 선 그림을, 아래에는 같은 분자의 공 모형을 놓았어요. 가지가 달린 점을 찾아 수소 수를 확인해요.",
      S=>{
        const {p,e}=branch(4,1,100);
        return combine(model(p.map(([x,y])=>[x,y+102]),e,{prefix:"top",lineOnly:true,hot:[3]}),
          model(p.map(([x,y])=>[x,y-150]),e,{...style(S),hot:[3]}));
      },S=>rowHud("두 그림","C₅H₁₂","갈림길의 수소",1),
      view,S=>S.view===2?"끝 세 곳에 아홉, 안쪽에 둘, 갈림길에 하나예요.":"아래 그림에 수소까지 표시해 보세요.")
  ]);

  const points=[0,-162,-89,-42,-0.5,36,69,98,126,151,174];
  const scale=S=>slide(S,"num","탄소 수",1,10);
  const plain=S=>model(chain(S.num),undefined,{size:S.num>7?36:46,focus:S.num-1});
  const nameHud=S=>rowHud("탄소",S.num+"개","이름",names[S.num]);
  const alkane=lesson("alkane","사슬에 이름 붙이기","긴 줄을 먼저 고르고 가까운 끝에서 번호를 매겨요.",
    "알케인 메테인 메틸기 주사슬 끓는점",{num:4,guess:-1,dir:0,site:1,path:0},[
    step("열 이름","탄소 수가 이름을 정해요",
      "기차의 칸 수를 세듯 탄소를 세어 봐요. 탄소와 수소로만 되고 단일 결합만 있는 열린 사슬을 <b>알케인</b>이라고 해요.",
      plain,nameHud,scale,S=>names[S.num]+"의 분자식은 "+formula(S.num)+"이에요.",
      "여기서는 가지 없는 알케인을 탄소 한 개부터 열 개까지 살펴봐요."),
    step("앞이름","네 개씩 끊어 읽어 봐요",
      "메·에·프로·뷰, 펜·헥·헵·옥, 노·데 순으로 리듬을 붙여 봐요. 일곱 번째 앞이름을 찾아보세요.",
      S=>model(chain(S.guess<0?7:6+S.guess),undefined,{size:42,blue:[0,1,2,3],focus:S.guess<0?undefined:5+S.guess}),
      S=>rowHud("목표 탄소",7,"고른 이름",S.guess<0?"?":names[6+S.guess]),
      S=>choose(S,"guess","일곱 번째는",["헥","헵","옥"]),
      S=>answer(S.guess,1)+(S.guess<0?"":"헥은 여섯, 헵은 일곱, 옥은 여덟이에요.")),
    step("가지 번호","가까운 끝을 1번으로 잡아요",
      "탄소 하나짜리 가지 –CH₃를 <b>메틸기</b>라고 해요. 가지가 하나면 그 위치 번호가 작아지는 쪽에서 세요.",
      S=>branched(5,3,{labels:seq(5,i=>String(S.dir?5-i:i+1)).concat("CH₃"),focus:3,size:56}),
      S=>rowHud("가지 위치",S.dir?2:4,"작은 번호",2),
      S=>choose(S,"dir","출발점",["왼쪽","오른쪽"]),
      S=>S.dir?"2번에 메틸기가 붙어 2-메틸펜테인이에요.":"4번보다 작은 번호를 만들 수 있어요."),
    step("긴 줄 찾기","굽은 길도 한 줄로 세요",
      "같은 점을 두 번 지나지 않는 가장 긴 길이 <b>주사슬</b>이에요. 세 끝 중 두 곳을 골라 노란 길을 비교해요.",
      S=>model([[-210,0],[-100,62],[10,0],[120,62],[10,-120],[120,-182]],[[0,1],[1,2],[2,3],[2,4],[4,5]],
        {hot:[[0,1,2],[0,1,3,4],[2,3,4]][S.path],labels:["왼","C","C","위","C","아래"],size:54}),
      S=>rowHud("전체 탄소",6,"선택한 길",S.path===1?5:4),
      S=>choose(S,"path","두 끝",["왼쪽과 위","왼쪽과 아래","위와 아래"]),
      S=>S.path===1?"다섯 개로 가장 길어요. 남은 하나가 3번에 붙어 3-메틸펜테인이에요.":"탄소 넷을 지났어요. 더 긴 길을 찾아보세요."),
    step("이름 그리기","3-메틸헥세인을 그려 봐요",
      "맨 뒤 헥세인을 보고 여섯 칸을 놓았어요. 왼쪽부터 세어 메틸기 하나를 달아 보세요.",
      S=>branched(6,S.site,{labels:["1","2","3","4","5","6","CH₃"],focus:S.site,size:52},96),
      S=>rowHud("왼쪽부터",S.site+1+"번","가까운 끝부터",Math.min(S.site+1,6-S.site)+"번"),
      S=>slide(S,"site","왼쪽 첫 탄소에서 이동",1,4,"칸"),
      S=>Math.min(S.site+1,6-S.site)===3?"맞아요! 반대쪽에서 4번인 자리도 같은 구조예요.":"지금은 2-메틸헥세인이에요."),
    step("식으로","가지의 탄소도 더해요",
      "메틸기 하나가 붙은 알케인이에요. 이름 끝에서 큰 줄의 탄소 수를 읽고 하나를 더한 뒤 수소 수를 구해요.",
      S=>branched(S.num,1,{focus:S.num,size:42},86),
      S=>rowHud("총 탄소",S.num+1,"분자식",formula(S.num+1)),
      S=>pickN("2-메틸 뒤의 주사슬 길이","num",[4,5,6,7],S.num,"개"),
      S=>"2-메틸"+names[S.num]+"의 수소는 2 × "+(S.num+1)+" + 2 = "+(2*S.num+4)+"개예요."),
    step("끓는점","길수록 떼어 놓기 어려워요",
      "가지 없는 알케인은 사슬이 길수록 분자끼리 끌어당기는 힘이 대체로 커져요. 기체로 흩어지려면 열이 더 필요해요.",
      plain,S=>rowHud("이름",names[S.num],"끓는점",points[S.num]+" °C"),scale,
      S=>"1기압, 25 °C에서는 "+(points[S.num]<25?"끓는점보다 높아 기체예요.":"끓는점보다 낮고 녹는점보다 높아 액체예요."),
      "1기압의 끓는점을 반올림했어요. 뷰테인은 소수 첫째 자리까지, 나머지는 정수로 나타냈어요.")
  ]);

  const pair=S=>model([[-90,0],[90,0]],[[0,1,S.order]],{full:true,size:52,arm:99});
  const order=S=>pickN("탄소 사이의 선","order",[1,2,3],S.order,"줄");
  const forms=["","에테인","에텐","에타인"];
  function fourData(S){
    const p=S.sample===2?loop(4):S.sample===1?[[-240,0],[-80,0],[80,0],[240,0]]:chain(4);
    const e=S.sample===2?closed(4):bonds(4);
    e[1][2]=S.sample===1?3:2;
    const h=hyd(p,e);
    return {p,e,h,count:total(h)};
  }
  const degree=S=>(10-fourData(S).count)/2;
  function four(S){
    const {p,e,h}=fourData(S);
    return model(p,e,{labels:h.map(v=>v?formula(1,v):"C"),size:70});
  }
  const stereo=S=>model([[-178,100],[-78,0],[78,0],[178,S.flip?-100:100]],
    [[0,1],[1,2,2],[2,3]],{labels:["CH₃","C","C","CH₃"],blue:[0,3],size:64});
  const unsat=lesson("unsat","이중 결합과 삼중 결합","선의 수를 바꿔 수소와 분자 모양의 변화를 살펴봐요.",
    "불포화도 에틸렌 아세틸렌 시스 트랜스 위치",{order:2,sample:0,flip:0,guess:-1,loc:4},[
    step("여러 줄","한 이웃에게 팔을 몇 개 쓸까요?",
      "두 손을 맞잡듯 탄소 둘이 팔을 두 개씩 쓰면 <b>이중 결합</b>, 세 개씩 쓰면 <b>삼중 결합</b>이에요.",
      pair,S=>rowHud("탄소 하나당 수소",4-S.order,"분자식",formula(2,8-2*S.order)),order,
      S=>"양쪽에 수소가 "+(4-S.order)+"개씩 붙어 총 "+(8-2*S.order)+"개예요."),
    step("불포화도","모자란 수소를 둘씩 묶어요",
      "탄소와 수소만 있는 분자에서 (2 × 탄소 수 + 2 − 수소 수) ÷ 2가 <b>불포화도</b>예요. 탄소 넷이면 수소 열 개가 기준이에요.",
      four,S=>rowHud("분자식",formula(4,fourData(S).count),"불포화도",S.guess<0?"?":degree(S)),
      S=>choose(S,"sample","뼈대",["이중","삼중","고리와 이중"])+pickN("불포화도는?","guess",[0,1,2,3],S.guess,""),
      S=>answer(S.guess,degree(S))+(S.guess<0?"":"(10 − "+fourData(S).count+") ÷ 2 = "+degree(S)+"예요."),
      "이중 결합과 고리는 각각 1, 삼중 결합은 2로 세요."),
    step("두 이름","익숙한 이름과 짝지어요",
      "과일이 익을 때 나오는 에틸렌은 <b>에텐</b>이에요. 아세틸렌의 다른 이름은 <b>에타인</b>이에요.",
      pair,S=>rowHud("이름",forms[S.order],"분자식",formula(2,8-2*S.order)),
      S=>pickN("에틸렌은 두 줄, 아세틸렌은 세 줄","order",[2,3],S.order,"줄"),
      S=>S.order===2?"에텐의 네 수소와 두 탄소는 한 평면에 있어요.":"에타인의 원자 넷은 일직선에 놓여요."),
    step("회전","두 줄은 쉽게 돌지 않아요",
      "축 하나에 달린 문처럼 단일 결합은 돌아갈 수 있어요. 이중 결합은 옆으로도 전자가 겹쳐서 그 겹침을 풀어야 돌아가요.",
      S=>model([[-180,106],[-80,0],[80,0],[180,S.order===1&&S.flip?-106:106]],
        [[0,1],[1,2,S.order],[2,3]],{focus:3}),
      S=>rowHud("가운데 선",S.order,"오른쪽 끝",S.order===1&&S.flip?"아래":"위"),
      S=>pickN("가운데 결합","order",[1,2],S.order,"줄")+choose(S,"flip","반 바퀴",["처음","돌려 보기"]),
      S=>S.order===2?"두 줄을 유지하면 노란 탄소가 위에 머물러요.":"가운데 축을 따라 오른쪽 부분만 돌릴 수 있어요."),
    step("같은 쪽","두 메틸기가 어디에 있나요?",
      "2-뷰텐의 이중 결합을 기준으로 파란 두 무리가 같은 쪽이면 <b>시스</b>, 반대쪽이면 <b>트랜스</b>예요.",
      stereo,S=>rowHud("분자식","C₄H₈","배치",S.flip?"트랜스":"시스"),
      S=>choose(S,"flip","다른 분자 보기",["시스","트랜스"]),
      S=>S.flip?"하나는 위, 하나는 아래에 있어요.":"둘 다 위에 있어요. 가운데 탄소마다 수소 하나는 생략했어요."),
    step("기름 속 줄","꺾인 줄은 나란히 놓기 어려워요",
      "식물성 기름에는 시스 이중 결합이 있는 지방산이, 동물성 지방에는 포화 지방산이 비교적 많은 경우가 흔해요.",
      S=>combine(...[0,1].map(j=>{
        const p=(S.flip?[[-206,-50],[-144,-15],[-82,-50],[-20,-15],[42,-50],[42,-121],[104,-156],[104,-227]]:chain(8,61)).map(([x,y])=>[x+j*(S.flip?104:0),y+j*128]);
        const e=bonds(8); if(S.flip)e[3][2]=2;
        return model(p,e,{prefix:"fat"+j,lineOnly:true});
      })),S=>rowHud("사슬 일부",S.flip?"불포화":"포화","줄마다 이중 결합",S.flip?1:0),
      S=>choose(S,"flip","지방산의 탄소 줄",["포화","시스 이중 결합"]),
      S=>S.flip?"꺾인 줄은 촘촘히 모이기 어려워 녹는점이 낮아지는 경향이 있어요.":"같은 길이라면 곧게 뻗은 줄이 더 촘촘히 모이기 쉬워요.",
      "코코넛 기름처럼 포화 지방산이 많은 식물성 기름도 있어요."),
    step("위치 찾기","두 줄의 시작 번호를 찾아요",
      "양 끝에서 각각 세어 이중 결합에 먼저 닿는 쪽을 골라요. 두 탄소 중 작은 번호로 위치를 써요.",
      S=>model(chain(6,96),bonds(6).map(([a,b])=>[a,b,b===S.loc?2:1]),{lineOnly:S.guess<0,labels:S.guess<0?[]:seq(6,i=>String(S.loc>3?6-i:i+1))}),
      S=>rowHud("탄소",6,"이름",S.guess<0?"?":Math.min(S.loc,6-S.loc)+"-헥센"),
      S=>slide(S,"loc","왼쪽에서 몇 번째 선",1,5,"번째")+pickN("위치 번호","guess",[1,2,3,4,5],S.guess,"번"),
      S=>answer(S.guess,Math.min(S.loc,6-S.loc))+(S.guess<0?"":"양쪽에서 세면 "+S.loc+"번과 "+(6-S.loc)+"번이에요."))
  ]);
  const cycle=S=>model(loop(S.num),closed(S.num),{size:46,focus:0});
  const size=S=>slide(S,"num","고리의 탄소",3,8);
  const ringName=n=>"사이클로"+names[n];
  function aromatic(dx=0,dy=0,prefix="mol",circle=true){
    const shift=([x,y])=>[x+dx,y*(dy ? .46 : 1)+dy];
    const sc=model(loop(6,117).map(shift),closed(6),{prefix,size:42});
    if(circle){
      const a=loop(60,69).map(shift).map(pos);
      sc.W.push({p:[...a,a[0]],tone:"acc thick"});
    }
    return sc;
  }
  const ring=lesson("ring","고리 모양","열린 사슬과 닫힌 고리를 비교하고 고리 이름을 읽어요.",
    "사이클로알케인 결합각 의자 모양 벤젠 방향족",{num:6,shut:0,chair:0,guess:-1,stack:0},[
    step("고리 닫기","팔찌처럼 두 끝을 이어요",
      "사슬 양 끝이 서로 팔을 하나씩 내밀려면 끝마다 수소 하나가 줄어야 해요. 닫기 전후의 식을 비교해요.",
      S=>model(loop(5),S.shut?closed(5):bonds(5),{labels:seq(5,i=>!S.shut&&(i===0||i===4)?"CH₃":"CH₂"),hot:[4],size:72}),
      S=>rowHud("분자식",formula(5,12-2*S.shut),"불포화도",S.shut),
      S=>choose(S,"shut","끝과 끝",["열기","닫기"]),
      S=>S.shut?"단일 결합뿐인 고리 하나라 수소는 2 × 5개예요.":"CH₃ 두 곳과 CH₂ 세 곳에 수소가 열두 개예요."),
    step("각도","작은 고리는 각이 좁아요",
      "평평한 정다각형을 그려 봐요. 단일 결합 네 개를 하는 탄소가 편한 각도인 약 109.5°와 비교해요.",
      cycle,S=>rowHud("꼭짓점",S.num,"정다각형 내각",+(180-360/S.num).toFixed(1)+"°"),
      size,S=>"180° − 360° ÷ "+S.num+"로 구해요. 실제 고리는 휘어질 수 있어요.",
      "내각은 소수 첫째 자리까지 반올림한 값이에요. 실제 분자에서 잰 각도와는 달라요."),
    step("의자 모양","양 끝을 반대로 구부려요",
      "사이클로헥세인은 등받이와 발판이 달린 의자처럼 휘어져요. 이때 탄소의 결합각이 약 109.5°에 가까워요.",
      S=>model(S.chair?[[-222,110],[-110,10],[90,60],[222,-110],[110,-20],[-90,-60]]:loop(6),closed(6),{blue:[0,3],size:42}),
      S=>rowHud("탄소",6,"분자식","C₆H₁₂"),
      S=>choose(S,"chair","나란히 비교할 모습",["평면 그림","의자 모양"]),
      S=>S.chair?"파란 두 끝이 서로 반대 방향으로 들리고 내려가요.":"평면 그림은 연결 순서를 보여 줘요."),
    step("벤젠","여섯 탄소에 수소 여섯이에요",
      "벤젠은 평평해요. 안쪽 원은 여섯 탄소가 전자를 함께 나눠 가진다는 표시예요. 원 자체가 탄소는 아니에요.",
      S=>aromatic(0,0,"mol",!!S.shut),S=>rowHud("수소",S.shut?6:12,"분자식",S.shut?"C₆H₆":"C₆H₁₂"),
      S=>choose(S,"shut","여섯 탄소 고리",["사이클로헥세인","벤젠"]),
      S=>S.shut?"탄소마다 수소가 하나예요. 고리 안의 여섯 결합 길이는 같아요.":"단일 결합뿐이라 탄소마다 수소가 둘이에요."),
    step("두 고리","평평한 면을 포개 봐요",
      "카드 두 장처럼 평평한 고리도 조금 비껴 포개져 서로 끌어당길 수 있어요. 두 분자를 잇는 새 결합선은 없어요.",
      S=>combine(aromatic(S.stack?-32:-174,S.stack?77:0,"first"),aromatic(S.stack?32:174,S.stack?-77:0,"second")),
      S=>rowHud("벤젠 분자",2,"전체 탄소",12),
      S=>choose(S,"stack","두 고리 놓기",["옆으로","비껴 포개기"]),
      S=>S.stack?"비스듬히 보니 위아래로 놓인 두 층이 보여요.":"각 분자 안에만 결합선이 있어요.",
      "고리가 서로 기울거나 한쪽 모서리가 다른 면을 향하기도 해요."),
    step("이름 읽기","사이클로 뒤를 읽어요",
      "<b>사이클로</b>는 고리라는 표시예요. 단일 결합만 있는 사이클로펜테인에 맞게 꼭짓점 수를 바꿔 봐요.",
      cycle,S=>rowHud("내 고리",ringName(S.num),"분자식",formula(S.num,2*S.num)),
      size,S=>S.num===5?"맞아요! 펜은 다섯, 고리라서 수소는 열 개예요.":"펜테인의 탄소 수를 떠올려 보세요."),
    step("향기와 이름","방향족이면 향이 날까요?",
      "향이 나는 물질을 연구하던 때 붙은 이름이 <b>방향족</b>이에요. 지금은 냄새가 아니라 고리를 따라 전자가 퍼지는 방식으로 구분해요.",
      S=>aromatic(0,0,"mol",!S.shut),S=>rowHud("물질",S.shut?"사이클로헥세인":"벤젠","방향족",S.shut?"아니요":"예"),
      S=>choose(S,"shut","두 고리 비교",["벤젠","사이클로헥세인"]),
      S=>S.shut?"육각형이라도 단일 결합만 있는 이 고리는 방향족이 아니에요.":"벤젠은 방향족의 대표예요. 향이 좋다는 뜻은 아니에요.")
  ]);
  return [draw,alkane,unsat,ring];
})();
