/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";

// 구조식의 가로 위치와 높이를 화면에 맞춰 배치해요.
const pos=(u,v)=>[u/(2*C),-u/(2*C),v];
const dot=(id,u,v,face="",tone="",w=face.length>3?94:face.length>1?74:52)=>{
  const [x,y]=pos(u,v);
  return {id,...CYL,x:x-w/2,y:y-w/2,z:v-w*.354,w,d:w,h:w*.708,face,tone,fs:21};
};
const tag=(id,u,v,text)=>{const [x,y,z]=pos(u,v); return {id,x,y,z,text,dy:0};};
const link=(a,b,tone="solid thick")=>({p:[pos(...a),pos(...b)],tone});
function molecule(points,edges,faces,colors=[],prefix="a"){
  const B=points.map(([u,v],i)=>dot(prefix+i,u,v,faces[i],colors[i]||""));
  const W=edges.flatMap(([i,j,n=1,tone])=>{
    const [x,y]=points[i],[a,b]=points[j],d=Math.hypot(a-x,b-y);
    return (n===2?[-8,8]:[0]).map(k=>{
      const dx=k*(b-y)/d,dy=k*(x-a)/d;
      return link([x+dx,y+dy],[a+dx,b+dy],tone);
    });
  });
  return {B,W};
}
const chain=n=>Array.from({length:n-1},(_,i)=>[i,i+1]);
const zig=(n,g=134,rise=76)=>Array.from({length:n},(_,i)=>[(i-(n-1)/2)*g,100+i%2*rise]);
const subNum=n=>String(n).replace(/\d/g,d=>"₀₁₂₃₄₅₆₇₈₉"[d]);
const formula=(c,h)=>"C"+(c===1?"":subNum(c))+"H"+subNum(h);
const sum=a=>a.reduce((x,y)=>x+y,0);
const shapes=["사슬","가지","고리"];
function skeleton(n,type){
  const p=zig(n),e=chain(n);
  if(type===1){
    p.splice(0,n,...zig(n-1),[zig(n-1)[1][0],326]);
    e[n-2]=[1,n-1];
  }
  if(type===2){
    for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n;
      p[i]=[145*Math.cos(a),165+145*Math.sin(a)];
    }
    e.push([n-1,0]);
  }
  const h=p.map((_,i)=>4-e.filter(pair=>pair.includes(i)).length);
  return {p,e,h};
}
function drawSkeleton(n,type,count=n){
  const {p,e,h}=skeleton(n,type);
  const sc=molecule(p,e,h.map(v=>formula(1,v).replace("H₁","H")),h.map((_,i)=>i===count-1?"sun":""));
  sc.B=sc.B.slice(0,count);
  return sc;
}

const L1=(()=>{
  const init=()=>({step:0,type:0,count:0});
  const model=S=>skeleton(5,S.type);
  const choose=S=>ctl(picks("탄소 다섯 개를 이으면","type",shapes,S.type));
  function sheet(){
    const B=[],W=[];
    for(let j=0;j<2;j++){
      const pts=[];
      for(const u of [-62,62]) for(let i=0;i<6;i++){
        const a=(i+.5)*Math.PI/3,x=Math.round(u+72*Math.cos(a)),y=Math.round(72*Math.sin(a));
        if(!pts.some(([a,b])=>a===x&&b===y)) pts.push([x,y]);
      }
      pts.forEach(([x,y],i)=>{
        const v=115+j*175+y*.7,u=x+j*24;
        B.push(dot("g"+j+"_"+i,u,v,"","dark",26));
        pts.slice(0,i).forEach(([a,b])=>{if(Math.hypot(x-a,y-b)<76) W.push(link([u,v],[a+j*24,115+j*175+b*.7]));});
      });
    }
    return {B,W};
  }
  return {id:"carbon",title:"탄소의 네 팔",sub:"선 하나에서 시작해 탄소와 수소가 몇 개인지 읽어 봐요.",legend:"선 하나는 결합 하나예요. 길이와 각도는 단순하게 그렸어요.",
    init,enter:S=>Object.assign(S,init(),{step:S.step}),acts:{reveal:S=>{S.count=(S.count+1)%6;}},
    changed:(S,key)=>{if(key==="type") S.count=0; else if(key==="count") S.count=Math.round(S.count);},
    goals:[["탄소의 결합 수",0],["세 가지 골격",1],["선에서 분자식 읽기",3],["탄소로 된 두 고체",5]],
    hud:S=>{
      if(!S.step) return [["메테인","CH₄"],["탄소의 결합","4개",1]];
      if(S.step>=4) return [["물질",S.step===4?"다이아몬드":"흑연"],["탄소 하나의 이웃",S.step===4?"4개":"3개",1]];
      const h=model(S).h.slice(0,S.step===1?5:S.count);
      return [["센 탄소",h.length+"개"],["붙은 수소",sum(h)+"개",1],["분자식",h.length===5?formula(5,sum(h)):"?"]];
    },
    steps:[
      {n:"네 팔",k:"개념",h:"탄소 하나에 수소 넷이 붙어요",
       b:"<p>가운데 탄소(C)에서 뻗은 선을 세어 봐요. 탄소는 보통 결합 네 개를 해요. 수소(H)는 하나씩만 해서 수소 네 개가 붙으면 <b>메테인</b>이 돼요.</p>",
       scene:()=>molecule([[0,160],[-140,160],[140,160],[0,290],[0,30]],[[0,1],[0,2],[0,3],[0,4]],["C","H","H","H","H"],["sun"])},
      {n:"골격",k:"직접 해보기",h:"탄소끼리도 손을 잡아요",
       b:"<p>CH₃는 탄소 하나에 수소 셋이 붙었다는 뜻이에요. 사슬의 두 끝을 이으면 수소가 몇 개 줄까요?</p>",
       c:S=>choose(S)+"<p>"+["양 끝은 CH₃, 안쪽 셋은 CH₂예요.","세 갈래로 갈라지는 탄소에는 수소가 하나만 붙어요.","양 끝에서 수소가 하나씩 줄어 모두 CH₂가 돼요."][S.type]+"</p>",
       scene:S=>drawSkeleton(5,S.type)},
      {n:"선 읽기",k:"직접 해보기",h:"선 네 개에 탄소는 몇 개일까요?",
       b:"<p>선으로 그린 구조식에서는 탄소와 거기에 붙은 수소를 생략해요. 왼쪽 끝부터 <b>끝점과 꺾인 곳</b>을 하나씩 짚어 봐요.</p>",
       c:S=>ctl(act("reveal",S.count===5?"선만 보기":"탄소 하나 더 보기"))+"<p>"+(S.count?model(S).h.slice(0,S.count).join(" + ")+" = "+sum(model(S).h.slice(0,S.count))+"개가 지금까지 센 수소예요.":"양쪽 끝도 한 개씩 세어야 해요.")+"</p>",
       scene:S=>drawSkeleton(5,0,S.count)},
      {n:"수소 세기",k:"직접 해보기",h:"네 개에서 선 수를 빼요",
       b:"<p>모두 단일 결합이에요. 가지가 갈라지는 곳도 한 번만 세요. 고리는 오른쪽에서 시작해 한 바퀴 돌아요.</p>",
       c:S=>choose(S)+ctl(range("확인한 탄소","count",S.count,0,5,1,S.count+"개","선만","모두"))+"<p>"+(S.count?"노란 자리의 수소는 4 − "+(4-model(S).h[S.count-1])+" = "+model(S).h[S.count-1]+"개예요.":"먼저 분자식을 예상해 보세요.")+"</p>",
       scene:S=>drawSkeleton(5,S.type,S.count)},
      {n:"다이아몬드",k:"개념",h:"이웃 넷과 단단히 이어져요",
       b:"<p>다이아몬드에서는 수소 없이 탄소끼리만 이어져요. 노란 탄소처럼 이웃 넷과 강하게 결합한 그물이 입체로 뻗어서 아주 단단해요.</p>",
       legend:"그물의 일부예요. 바깥쪽 탄소에도 이웃이 더 있어요.",
       scene:()=>molecule([[0,165],[0,310],[-146,125],[142,135],[0,40],[-238,210],[-202,35],[230,220],[213,32]],[[0,1],[0,2],[0,3],[0,4],[2,5],[2,6],[3,7],[3,8]],Array(9).fill("C"),["sun"])},
      {n:"흑연",k:"개념",h:"얇은 층이 미끄러져요",
       b:"<p>흑연에서는 탄소가 이웃 셋과 이어져 벌집 같은 층을 만들어요. 층끼리는 약하게 끌어당겨요. 연필로 글씨를 쓰면 얇은 층이 떨어져 종이에 남아요.</p>",
       legend:"점은 탄소예요. 두 층의 일부만 떼어 그렸어요.",scene:sheet}
    ]};
})();

const L2=(()=>{
  const bp=[36.1,68.7,98.4,125.6,150.8],names=["펜테인","헥세인","헵테인","옥테인","노네인"];
  const init=()=>({step:0,type:0,n:5});
  function oxygen(S){
    const t=S.type;
    return molecule(t?[[-165,120],[165,120],[0,200]]:[[-165,120],[0,200],[165,120]],t?[[0,2],[2,1]]:chain(3),["CH₃",t?"CH₃":"CH₂",t?"O":"OH"],["","","sun"]);
  }
  const select=S=>ctl(picks("C₂H₆O","type",["에탄올","다이메틸 에테르"],S.type));
  const scale=S=>ctl(range("탄소 수","n",S.n,5,9,1,S.n+"개","5개","9개"));
  function plot(S){
    const p=zig(S.n,60,60).map(([x,z])=>[x,290+(z-100)*.5]);
    const sc={B:p.map(([u,v],i)=>dot("a"+i,u,v,"","dark",27)),W:chain(S.n).map(([i,j])=>link(p[i],p[j]))};
    bp.forEach((v,i)=>{
      const u=(i-2)*113,[x,y]=pos(u,0);
      sc.B.push({id:"bp"+i,...CYL,x:x-30,y:y-30,z:0,w:60,d:60,h:v,face:"C"+(5+i),fs:18,tone:S.n===5+i?"sun":"",hit:["n",5+i]});
    });
    return sc;
  }
  return {id:"isomers",title:"모양이 다르면 성질도 달라요",sub:"원자 수가 같을 때와 사슬 길이가 다를 때를 나눠서 비교해요.",legend:"끓는점은 1기압에서 잰 값을 반올림했어요.",
    init,enter:S=>Object.assign(S,init(),{step:S.step,n:S.step===4?7:5}),acts:{},
    goals:[["분자식과 연결 순서",0],["작용기와 성질",2],["끓는점 자료 읽기",4]],
    hud:S=>S.step===0?[["분자식","C₄H₁₀"],["CH₃",skeleton(4,S.type).h.filter(x=>x===3).length+"개",1],["끓는점",S.type?"−11.7°C":"−0.5°C"]]:
      S.step===3?[["위","산"],["아래","에스터"]]:S.step<3?[["분자식","C₂H₆O"],["산소 옆 탄소",1+S.type+"개",1],["끓는점",S.type?"−24.8°C":"78.4°C"]]:
      [["물질",names[S.n-5]],["분자식",formula(S.n,2*S.n+2)],["끓는점",bp[S.n-5]+"°C",1]],
    steps:[
      {n:"두 골격",k:"직접 해보기",h:"탄소 넷을 잇는 길은 두 가지예요",
       b:"<p>원자 수를 적은 <b>분자식</b>은 둘 다 C₄H₁₀이에요. 연결이 다른 이런 짝을 구조 이성질체라고 해요.</p>",
       c:S=>ctl(picks("골격을 바꿔 보세요","type",["뷰테인","아이소뷰테인"],S.type))+"<p>"+(S.type?"가운데 CH에 CH₃ 셋이 붙어요.":"CH₃ 두 개 사이에 CH₂ 두 개가 있어요.")+"</p>",
       scene:S=>drawSkeleton(4,S.type)},
      {n:"산소 자리",k:"직접 해보기",h:"산소가 어디에 붙었나요?",
       b:"<p>노란 부분을 보세요. 산소(O)가 끝에 있을 때와 탄소 사이에 있을 때, 수소를 모두 더하면 둘 다 여섯 개예요.</p>",
       c:S=>select(S)+"<p>"+(S.type?"3 + 3 = 6이에요. 산소 양쪽에 탄소가 있어요.":"3 + 2 + 1 = 6이에요. 마지막 하나는 산소에 붙어요.")+"</p>",scene:oxygen},
      {n:"작용기",k:"직접 해보기",h:"작은 부분이 끓는점을 바꿔요",
       b:"<p>성질을 좌우하는 원자 무리를 <b>작용기</b>라고 해요. 에탄올의 –OH는 이웃 분자와 수소 결합이라는 끌림을 만들어 끓는점을 높여요.</p>",
       c:S=>select(S)+"<p>"+(S.type?"C–O–C에는 O–H가 없어요. 25°C에서 기체예요.":"25°C에서 액체예요. 에테르보다 끓는점이 약 103°C 높아요.")+"</p>",
       scene:S=>{
         const sc={B:[],W:[]};
         for(const d of [1,-1]){
           const p=S.type?[[-166,260-d*105],[166,260-d*105],[0,260-d*142]]:
             d===1?[[-205,146],[-65,86],[65,116],[65,222]]:
                   [[-205,410],[-65,470],[65,410],[177,456]];
           const part=molecule(p,S.type?[[0,2],[2,1]]:chain(4),S.type?["CH₃","CH₃","O"]:["CH₃","CH₂","O","H"],["","","sun","sun"],d===1?"a":"b");
           sc.B.push(...part.B);
           sc.W.push(...part.W);
         }
         if(!S.type) sc.W.push([pos(65,222),pos(65,410)]);
         return sc;
       },
       legend:"두 분자 사이의 점선은 수소 결합이에요. 에테르끼리는 이 결합이 없어요."},
      {n:"냄새",k:"개념",h:"코도 작용기의 차이를 느껴요",
       b:"<p>식초의 신 냄새를 내는 아세트산에는 –COOH가 있어요. 과일 향이 나는 아세트산 에틸은 그 자리의 H 대신 탄소 사슬이 붙어 있어요.</p><p>작용기와 나머지 골격이 함께 냄새에 영향을 줘요.</p>",
       scene:()=>{const a=molecule([[-195,260],[-65,260],[65,260]],chain(3),["CH₃","COO","H"],["","sun","sun"]);
         const b=molecule([[-195,65],[-65,65],[65,65],[195,65]],chain(4),["CH₃","COO","CH₂","CH₃"],["","sun"],"b");
         return {B:a.B.concat(b.B),W:a.W.concat(b.W)};},legend:"위는 아세트산, 아래는 아세트산 에틸이에요. COO는 C(=O)–O를 줄여 썼어요."},
      {n:"사슬 길이",k:"직접 해보기",h:"사슬이 길수록 끓는점이 높아져요",
       b:"<p>가지 없이 단일 결합으로 이어진 탄소 사슬끼리 비교해요. 사슬이 길수록 분자끼리 끌어당기는 힘이 대체로 커져요.</p>",
       c:S=>scale(S)+(S.n===5?"<p>비교 기준인 펜테인이에요.</p>":"<p>펜테인보다 끓는점이 <b>"+(bp[S.n-5]-bp[0]).toFixed(1)+"°C</b> 높아요.</p>"),scene:plot,
       legend:"위의 점은 탄소예요. 아래 기둥 높이는 0°C부터 잰 끓는점이에요."}
    ]};
})();

const L3=(()=>{
  const init=()=>({step:0,turn:0,kind:0,side:0});
  const groups=[["CH₃","H","CH₃","OH"],["CH₃","H","C₂H₅","OH"],["H","H","CH₃","OH"]];
  const mirror=a=>[a[0],a[3],a[2],a[1]];
  const rotate=(a,t)=>t?[...a.slice(2),...a.slice(0,2)]:a;
  const compare=S=>{
    const a=groups[S.kind],b=rotate(mirror(a),S.turn);
    return {a,b,n:a.filter((x,i)=>x===b[i]).length};
  };
  function cross(a,u,id,other){
    const p=[[u,230],[u,380],[u+122,230],[u,80],[u-122,230]];
    return molecule(p,[[0,1],[0,2],[0,3],[0,4]],["C",...a],["dark",...a.map((v,i)=>other?(other[i]===v?"sun":"acc"):v==="OH"?"sun":"")],id);
  }
  function pair(S){
    const {a,b}=compare(S),l=cross(a,-200,"l"),r=cross(b,200,"r",a);
    l.B.slice(1).forEach(b=>b.tone="");
    return {B:[...l.B,...r.B],W:[...l.W,...r.W,[pos(0,0),pos(0,460)]]};
  }
  const turn=S=>ctl(picks("오른쪽 그림 돌리기","turn",["그대로","반 바퀴"],S.turn));
  const hands=()=>{
    const outline=[[-44,0],[-46,44],[-72,85],[-75,161],[-59,167],[-48,108],[-47,211],[-27,215],[-21,115],[-16,242],[5,242],[9,118],[18,222],[38,218],[37,111],[82,155],[96,140],[55,66],[39,41],[39,0]];
    return {B:[-1,1].map(d=>prism("hand"+d,outline.map(([x,z])=>{
      const X=d*(144-x)/C;return [X,z+X/2];
    }),{y:-7,t:14,tone:d===1?"sun":"acc"})),W:[[pos(0,-10),pos(0,270)]]};
  };
  return {id:"mirror",title:"거울에 비친 분자",sub:"거울에 비춘 뒤 돌려서 포개지는지 살펴봐요.",legend:"십자에서 가로는 앞으로, 세로는 뒤로 뻗은 결합이에요.",
    init,enter:S=>Object.assign(S,init(),{step:S.step,kind:S.step===1?1:0}),acts:{},
    goals:[["거울상과 두 손",0],["카이랄 중심 찾기",2],["코가 구별하는 두 향",4]],
    hud:S=>!S.step?[["손바닥","같은 방향"],["엄지","반대쪽"]]:S.step===4?[["카르본","C₁₀H₁₄O"],["대표 향",S.side?"캐러웨이":"스피어민트",1]]:
      S.step===2?[["서로 다른 무리",new Set(groups[S.kind]).size+"종",1],["카이랄 중심",S.kind===1?"맞아요":"아니에요"]]:
      [["같은 자리",compare(S).n+" / 4",1],["다른 자리",4-compare(S).n+"개"]],
    steps:[
      {n:"두 손",k:"개념",h:"왼손 장갑을 오른손에 낄 수 있나요?",
       b:"<p>두 손바닥을 같은 쪽으로 향하게 하고 겹쳐 보세요. 엄지가 어긋나요. 손을 뒤집으면 이번엔 손등과 손바닥이 바뀌어요.</p>",
       scene:hands,legend:"가운데 점선을 거울이라고 생각해 봐요."},
      {n:"거울상",k:"직접 해보기",h:"두 자리가 맞아도 둘은 어긋나요",
       b:"<p>가운데 탄소에서 네 무리가 입체로 뻗어요. 오른쪽 거울상을 반 바퀴 돌려 보세요. 노란 자리는 왼쪽과 같아요.</p>",
       c:S=>turn(S)+"<p>"+(S.turn?"H와 OH가 맞지만 위아래가 바뀌었어요.":"위아래는 같지만 H와 OH가 바뀌었어요.")+"</p>",scene:pair},
      {n:"중심 찾기",k:"직접 해보기",h:"네 무리가 모두 다른가요?",
       b:"<p>단일 결합 넷에 서로 다른 무리가 붙은 탄소를 <b>카이랄 중심</b>이라고 해요. 첫 원자가 같으면 그다음까지 따라가요.</p>",
       c:S=>ctl(picks("가운데 탄소를 살펴봐요","kind",["가","나","다"],S.kind))+"<p>"+["CH₃가 두 번 나와요.","CH₃와 C₂H₅는 탄소 수가 달라요. 네 무리가 모두 달라서 거울상과 포개지지 않아요.","H가 두 번 나와요."][S.kind]+"</p>",
       scene:S=>cross(groups[S.kind],0,"l")},
      {n:"포개기",k:"직접 해보기",h:"같은 무리가 둘이면 어떨까요?",
       b:"<p>‘가’는 위아래가 모두 CH₃예요. 거울상을 돌려서 네 자리를 모두 맞춰 보세요.</p>",
       c:S=>turn(S)+"<p>"+(S.turn?"네 자리가 다 맞았어요. 같은 분자예요.":"가로로 놓인 두 무리가 서로 바뀌어 있어요.")+"</p>",scene:pair},
      {n:"카르본",k:"개념",h:"거울에 비추면 향도 달라져요",
       b:"<p>코에서 냄새 분자를 알아보는 단백질을 수용체라고 해요. 수용체도 입체라서 카르본의 두 거울상에 다르게 반응할 수 있어요.</p>",
       c:S=>ctl(picks("카르본의 거울상","side",["(R)형","(S)형"],S.side))+"<p>"+(S.side?"캐러웨이 열매의 향을 떠올리게 해요.":"스피어민트의 상쾌한 향을 떠올리게 해요.")+"</p>",
       legend:"노란 탄소가 카이랄 중심이에요. 굵어지는 가지는 앞쪽으로 나와요.",
       scene:S=>{
         // 곁가지가 앞으로 나온 이 배치는 (S)형이고, 좌우를 뒤집으면 (R)형이에요.
         const d=S.side?1:-1,p=[[0,300],[110,240],[110,120],[0,60],[-110,120],[-110,240],[0,410],[215,302],[0,-60],[-106,-120],[106,-120]].map(([x,z])=>[x*d,z+130]);
         const sc=molecule(p,[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0,2],[0,6],[1,7,2],[8,9],[8,10,2]],Array(11).fill(""));
         // 넓은 끝이 보는 쪽으로 향하는 쐐기 결합
         for(let k=-12;k<=12;k+=4) sc.W.push(link(p[3],[p[8][0]+k,p[8][1]]));
         sc.B=p.map(([x,z],i)=>dot("a"+i,x,z,i===7?"O":"",""+(i===3?"sun":i===7?"acc":"dark"),i===7?50:32));
         return sc;
       }}
    ]};
})();

const L4=(()=>{
  const init=()=>({step:0,after:0,n:0});
  const switcher=S=>ctl(picks("결합 비교","after",["반응 전","반응 후"],S.after));
  const added=S=>S.step===2?!S.after:!!S.after;
  function addition(S){
    const a=added(S);
    return molecule([[-105,105],[105,105],[-105,265],[105,265]],a?[[0,1],[0,2,1,"acc thick"],[1,3,1,"acc thick"]]:[[0,1,2],[2,3]],["CH₂","CH₂","H","H"],["","","sun","sun"]);
  }
  function oil(S){
    const B=[],W=[];
    for(let j=0;j<3;j++){
      const bent=j>=S.n;
      const p=Array.from({length:7},(_,i)=>{
        const [x,z]=bent?[[-228,-48],[-159,-52],[-106,0],[-32,0],[18,-54],[91,-60],[141,-114]][i]:[(i-3)*74,i%2*30];
        return [x,470-j*145+Math.min(j,S.n)*35+z];
      });
      p.forEach(([u,v],i)=>B.push(dot("oil"+j+"_"+i,u,v,"",i===2||i===3?"sun":"dark",26)));
      W.push(...molecule(p,chain(7).map(([i,k])=>[i,k,i===2&&j>=S.n?2:1]),[]).W);
    }
    return {B,W};
  }
  return {id:"bonds",title:"끼워 넣고 떼어 내기",sub:"원자를 따라가며 사라진 선과 새로 생긴 선을 찾아봐요.",legend:"반응 전후의 결합만 비교해요. 선 두 줄은 이중 결합이에요.",
    init,enter:S=>Object.assign(S,init(),{step:S.step}),acts:{},
    changed:(S,key)=>{if(key==="n") S.n=Math.round(S.n);},
    goals:[["이중 결합 세기",0],["더하기와 빼기",2],["자리 바꾸기",3],["기름과 수소",4]],
    hud:S=>S.step===4?[["남은 이중 결합",3-S.n+"개"],["더한 H₂",S.n+"개"],["붙은 H",2*S.n+"개",1]]:
      S.step===3?[["탄소의 짝",S.after?"Y":"X"],["짝이 바뀐 조각",4*S.after+"개",1]]:
      [["탄소 사이 선",added(S)?"1개":"2개"],["탄소에 붙은 H",added(S)?"6개":"4개",1],["따로 있는 H₂",added(S)?"0개":"1개"]],
    steps:[
      {n:"두 줄",k:"원리",h:"두 줄은 두 몫으로 세요",
       b:"<p>아래 에텐의 탄소 하나를 골라 봐요. 옆 탄소와 두 줄, 수소 둘과 한 줄씩 해서 합이 넷이에요. 위에는 수소 분자 H₂가 따로 있어요.</p>",scene:addition},
      {n:"더하기",k:"직접 해보기",h:"탄소마다 수소가 하나씩 붙어요",
       b:"<p>H–H가 끊어지고 탄소 사이 두 줄이 한 줄로 줄어요. 그 대신 C–H가 두 개 생기는 <b>첨가 반응</b>이에요.</p>",
       c:S=>switcher(S)+"<p>"+(S.after?"CH₂에 H가 하나씩 더 붙어 에테인 C₂H₆가 돼요.":"에텐 C₂H₄와 H₂를 합치면 수소는 모두 여섯 개예요.")+"</p>",scene:addition},
      {n:"빼기",k:"직접 해보기",h:"반대로 두 자리가 비면요?",
       b:"<p>이웃 탄소에서 H가 하나씩 떨어져 H₂가 되고 탄소 사이에 결합 하나가 더 생겨요. 이렇게 작은 분자가 빠지는 변화를 <b>제거 반응</b>이라고 해요.</p>",
       c:S=>switcher(S)+"<p>탄소에 붙은 수소 "+(added(S)?"6개 + 따로 0개":"4개 + 따로 2개")+"로 합은 같아요.</p>",scene:addition},
      {n:"바꾸기",k:"직접 해보기",h:"한 자리에 다른 무리가 와요",
       b:"<p>탄소에 붙은 X가 떠나고 Y가 그 자리를 차지해요. 이렇게 짝을 바꾸는 변화를 <b>치환 반응</b>이라고 해요.</p>",
       c:switcher,legend:"X와 Y는 원자 하나씩을 나타내는 예시 기호예요.",
       scene:S=>molecule([[-100,255],[100,255],[100,85],[-100,85]],S.after?[[0,3,1,"acc thick"],[1,2,1,"acc thick"]]:[[0,1],[2,3]],["CH₃","X","H","Y"],["","sun","","acc"])},
      {n:"기름",k:"직접 해보기",h:"기름이 더 잘 굳는 까닭이에요",
       b:"<p>기름 속 사슬은 시스 이중 결합에서 꺾여요. 여기에 수소가 더해지면 사슬이 가지런히 모이기 쉬워져 녹는점이 대체로 올라가요.</p>",
       c:S=>ctl(range("수소를 더한 자리","n",S.n,0,3,1,S.n+"곳","없음","세 곳"))+"<p>H₂ "+S.n+"개에서 수소 원자 "+2*S.n+"개가 붙었어요.</p>",
       legend:"사슬 세 가닥의 일부예요. 꺾임을 강조하고 수소는 생략했어요.",scene:oil}
    ]};
})();

const L5=(()=>{
  const init=()=>({step:0,part:1,cut:0,m:3,bio:0});
  const fractions=["휘발유","등유","경유"];
  const temperatures=[150,220,300];
  function tower(S){
    const B=[],W=[],L=[];
    for(let i=0;i<5;i++){
      const z=i*124;
      B.push({id:"floor"+i,...CYL,x:-100,y:4,z,w:96,d:96,h:124,tone:i===3-S.part?"sun":i===0?"acc":""});
      if(i>0&&i<4){
        const k=3-i,v=z+62;
        W.push({...link([-90,v],[95,v],k===S.part?"acc thick":"solid thick"),arrow:1});
        B.push(dot("out"+k,158,v,fractions[k],k===S.part?"sun":"",74));
      }
    }
    B.push(dot("feed",-308,62,"원유","dark",80));
    W.push({...link([-308,62],[-165,62],"acc thick"),arrow:1});
    W.push({...link([-178,155],[-178,532],"acc"),arrow:1});
    L.push(tag("cold",-90,713,"위는 서늘해요"),tag("hot",-90,-94,"아래는 뜨거워요"),tag("vapor",-260,350,"증기"));
    return {B,W,L};
  }
  function cracking(S){
    const k=3+S.cut;
    const p=[...zig(k,84,48).map(([u,v])=>[u,v+210]),...zig(10-k,84,48)];
    const e=chain(10).filter(([i])=>i!==k-1).map(([i,j])=>[i,j,i===k?2:1]);
    const B=p.map(([x,z],i)=>dot("c"+i,x,z,"C",i<k?"sun":"acc",44)),W=molecule(p,e,[]).W;
    const original=zig(10,54,30).map(([x,z])=>[x,z+425]);
    original.forEach(([x,z],i)=>B.push(dot("start"+i,x,z,"",i<k?"sun":"acc",24)));
    W.push(...molecule(original,chain(10),[]).W);
    const cut=(original[k-1][0]+original[k][0])/2;
    W.push([pos(cut,490),pos(cut,590)]);
    return {B,W};
  }
  const masses=S=>[S.m*12,S.m*32,S.m*44];
  function balance(S){
    const B=[],L=[];
    masses(S).forEach((v,i)=>{
      const u=(i-1)*190,[x,y]=pos(u,0);
      B.push({id:"mass"+i,...CYL,x:x-48,y:y-48,z:0,w:96,d:96,h:v*.8,tone:["dark","sun","acc"][i]});
      L.push(tag("name"+i,u,v*.8+68,["C","O₂","CO₂"][i]+" "+v+" g"));
    });
    return {B,L,V:[pos(190,365)]};
  }
  return {id:"oil",title:"석유에서 나온 것들",sub:"원유를 나누고, 긴 사슬을 쪼개고, 탄소가 어디로 가는지 따라가요.",legend:"증류탑을 단순화했어요. 온도는 설명을 위한 예시예요.",
    init,enter:S=>Object.assign(S,init(),{step:S.step}),acts:{},
    goals:[["끓는점과 증류탑",1],["분자를 나누는 크래킹",2],["완전 연소와 질량",4],["바이오 원료의 탄소",5]],
    hud:S=>{
      const k=S.cut+3;
      if(S.step<2) return [["나오는 곳",fractions[S.part]],["층 온도",temperatures[S.part]+"°C",1]];
      if(S.step===2) return [["원래","C₁₀H₂₂"],["두 사슬",formula(k,2*k+2)+" + "+formula(10-k,2*(10-k)),1]];
      if(S.step===3) return [["탄소 원자","1개"],["산소 원자","2개"],["CO₂ 분자","1개",1]];
      if(S.step===4) return [["연료 속 탄소",S.m*12+" g"],["나오는 CO₂",S.m*44+" g",1]];
      return [["탄소의 출처",S.bio?"최근 대기":"지하"],["연소 때 CO₂","132 g"]];
    },
    steps:[
      {n:"증류탑",k:"개념",h:"원유에는 여러 분자가 섞여요",
       b:"<p>원유의 일부가 기체가 되어 증류탑을 올라가요. 위로 갈수록 온도가 낮아요. 끓는점이 높은 성분은 아래쪽에서 먼저 액체로 돌아와요.</p>",scene:tower},
      {n:"나누기",k:"직접 해보기",h:"어느 높이에서 모일까요?",
       b:"<p>끓는점이 비슷한 성분끼리 모아 나누는 일을 <b>분별 증류</b>라고 해요. 각 층에서 얻는 기름도 여러 물질의 혼합물이에요.</p>",
       c:S=>ctl(picks("기름을 골라 보세요","part",fractions,S.part))+"<p>"+["휘발유 성분은 비교적 끓는점이 낮아 더 높이 올라가요.","등유는 휘발유와 경유가 나오는 곳 사이에서 모여요.","경유 성분은 비교적 끓는점이 높아 더 아래에서 모여요."][S.part]+"</p>",scene:tower},
      {n:"크래킹",k:"직접 해보기",h:"긴 사슬 하나를 둘로 쪼개요",
       b:"<p>증류에서는 분자가 그대로예요. <b>크래킹</b>에서는 탄소 사이 결합이 끊어져 작은 분자들이 생겨요. 그림에서는 한쪽에 이중 결합도 생겼어요.</p>",
       c:S=>ctl(range("노란 탄소 수","cut",S.cut,0,4,1,S.cut+3+"개","3개","7개"))+"<p>탄소는 "+(S.cut+3)+" + "+(7-S.cut)+" = 10개, 수소는 "+(8+2*S.cut)+" + "+(14-2*S.cut)+" = 22개예요.</p>",
       scene:cracking,legend:"맨 위 사슬을 점선에서 나눈 예예요. 수소는 생략했어요."},
      {n:"연소",k:"원리",h:"탄소 하나가 CO₂ 하나로 가요",
       b:"<p>탄소와 수소로 된 연료가 완전히 타면 이산화탄소와 물이 생겨요. 탄소 하나마다 산소 원자 둘이 붙어요.</p><p>탄소 12 g에 산소 32 g이 합쳐져 CO₂ 44 g이 돼요.</p>",
       legend:"탄소만 따라가요. 물에 들어간 산소는 그림에서 뺐어요.",
       scene:()=>molecule([[0,135],[-155,135],[155,135]],[[0,1,2],[0,2,2]],["C","O","O"],["dark","sun","sun"])},
      {n:"질량",k:"직접 해보기",h:"탄소보다 무거운 CO₂가 나와요",
       b:"<p>연료 속 탄소 질량에 <b>44/12</b>를 곱해요. 늘어난 무게는 공기에서 온 산소예요.</p>",
       c:S=>ctl(range("탄소 질량","m",S.m,1,9,1,S.m*12+" g","12 g","108 g"))+"<p>"+S.m*12+" × 44 ÷ 12 = <b>"+S.m*44+" g</b>이에요.</p>",
       scene:balance,legend:"완전 연소를 가정하고 탄소와 산소의 상대 질량을 12와 16으로 잡았어요."},
      {n:"바이오",k:"직접 해보기",h:"탄소가 어디에서 왔을까요?",
       b:"<p>식물에서 얻은 바이오 원료에는 자랄 때 공기에서 받아들인 탄소가 들어 있어요. 같은 양의 탄소를 완전히 태우면 나오는 CO₂ 양은 같아요.</p>",
       c:S=>ctl(picks("탄소 36 g의 출처","bio",["원유","식물"],S.bio))+"<p>"+(S.bio?"전체 배출량을 따질 때는 재배와 운송, 토지 이용 변화도 살펴야 해요.":"땅속에 오래 묻혀 있던 탄소가 대기로 나와요.")+"</p>",
       legend:"화살표는 탄소의 이동이에요. 원료 속 탄소 36 g만 따라가요.",
       scene:S=>{
         const a=[-170,75],b=[170,75],c=[0,305];
         const B=[dot("source",...a,S.bio?"식물":"원유",S.bio?"sun":"dark",96),dot("fuel",...b,"연료","acc",96),dot("air",...c,"CO₂","",96)];
         const W=[[a,b],[b,c],...(S.bio?[[c,a]]:[])].map(([p,q])=>({...link(p,p.map((x,i)=>x+.72*(q[i]-x)),"acc"),arrow:1}));
         return {B,W,L:[tag("sky",0,407,"대기")]};
       }}
    ]};
})();

startApp("organic",[L1,L2,L3,L4,L5]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
