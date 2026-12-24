"use strict";

SIZE.analysis4Cup=[110,110,125];
ART.analysis4Cup=(w,d,h,o)=>{
  const a=w/2,r=a*.76,f=o.fill??65;
  let s=cyl(a,a,0,r,103,["#eefaff","#d4eafa","#9ac4de"])+cyl(a,a,4,r-3,f,mat(o,"teal"));
  if(o.probe){
    s+=cyl(a,a,22,10,125,MAT.white)+cyl(a,a,143,14,35,MAT.navy)+cyl(a,a,178,6,12,MAT.steel)
      +disc(a,a,22,10,o.cloud?"#998878":"#ffce66")+cyl(a,a,127,11,10,mat(o,"acc"));
  }
  return s+disc(a,a,103,r,"none")+line([[a-r*.68,a+r*.68,15],[a-r*.68,a+r*.68,94]],"#ffffffaa",5)
    +seq(9,i=>line([[a+17,a+39,14+i*9],[a+(i%2?25:32),a+39,14+i*9]],"#35445f",2)).join("");
};
SIZE.analysis4Scale=[150,110,86];
ART.analysis4Scale=(w,d,h,o)=>cube(0,0,0,w,d,39,MAT.white)+cyl(75,55,39,41,9,MAT.steel)
  +cyl(75,55,48,23,28,mat(o,"sun"))+cyl(75,55,76,11,10,mat(o,"sun"))
  +onF(9,6,108,27,d,"#152d41")+word(o.text,"F",63,d,19,17,"#91f6db",1)+onF(125,12,15,15,d,LED[o.st||"ok"]);
SIZE.analysis4Target=[210,210,16];
ART.analysis4Target=(w,d,h,o)=>cyl(105,105,0,100,10,MAT.navy)
  +["#fff","#74a8da","#fff","#74a8da","#ffcc64"].map((c,i)=>disc(105,105,11,97-i*19,c,NOL)).join("")
  +[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]].map(([u,v])=>cyl(105+o.shift+u*o.spread,105+v*o.spread,11,5,4,MAT.bad)).join("");

const [ERRORS,STDDEV,LOD,ELECTRODE,REALTEST]=(()=>{
  // 단계마다 조작값 하나를 기억해요. 그림과 풀이, 표시창은 같은 계산 결과를 써요.
  function lesson(id,title,sub,key,goals,rows){
    const read=(S,i)=>rows[i].run(S["v"+i]);
    return {id,title,sub,key,legend:SIM,goals,acts:{},
      init:()=>({step:0,part:0,...Object.fromEntries(rows.map((r,i)=>["v"+i,r.start]))}),
      hud:S=>{const a=read(S,S.step);return [[a.label,String(a.value),1]];},
      steps:rows.map(({n,h,b,label,opts,r,legend},i)=>{
        const key="v"+i;
        return {n,h,b:"<p>"+b+"</p>",k:"직접 해보기",legend,r,
          c:S=>{
            const v=S[key],a=read(S,i),[lo,hi,inc,unit]=opts;
            return ctl(typeof lo==="string"?picks(label,key,opts,v):range(label,key,v,lo,hi,inc,v+unit,lo+unit,hi+unit))+"<p>"+a.note+"</p>";
          },scene:S=>read(S,i).scene};
      })};
  }
  const step=(n,h,b,label,opts,start,run,r,legend)=>({n,h,b,label,opts,start,run,r,legend});
  const showResult=(label,value,note,scene)=>({label,value,note,scene});
  const item=(art,id,name,o={})=>({art,id,name,o});
  const cup=(name,m="teal",fill=65,id="cup")=>item("analysis4Cup",id,name,{m,fill});
  const probe=(name,m="teal",cloud=false)=>item("analysis4Cup","probe",name,{m,probe:1,h:190,cloud});
  const scale=(text,name="저울",st="ok")=>item("analysis4Scale","scale",name,{text,st});
  const screen=(name,text)=>item("monitor","display",name,{text,w:176,h:136});
  const graph=(name,data,st="ok")=>item("monitor","trace",name,{data,st,w:203,h:145});
  const doc=name=>item("doc","record",name,{w:84,h:106});
  const time=t=>item("clock","timer","걸린 시간",{t});
  const bar=(name,h,id="result",m="sun")=>item("bar",id,name,{h:Math.max(4,h),m,grow:1});
  function layout(flow,...items){
    const B=items.map(({art,id,o},i)=>part(art,id,(i-(items.length-1)/2)*(items.length===2?260:215),0,o));
    return {B,L:B.map((b,i)=>(i%2?above:under)(b,items[i].name)),
      W:flow?B.slice(1).map((b,i)=>link(B[i],b,{flow:go2()})):[]};
  }
  const pair=(...items)=>layout(false,...items), path=(...items)=>layout(true,...items);
  const target=(name,shift,spread,id="target")=>item("analysis4Target",id,name,{shift,spread});
  const signed=v=>v>0?"+"+v:String(v);
  const errors=lesson("errors","재면 틀려요","과녁 한가운데와 자국 사이를 살펴봐요.","참값 정확도 정밀도 재현성 계통 오차 우연 오차 유효숫자 반올림",
    [["오차의 방향 읽기",0],["몰림과 치우침 구별하기",1],["믿을 자리 정하기",3],["두 오차 합치기",6]],[
    step("참값","기준에서 얼마나 빗나갔나요?","과녁의 중심처럼 기준이 되는 <b>참값</b>을 100 g으로 놓아요. 잰 값에서 참값을 빼면 <b>오차</b>예요.","잰 값",[95,105,1," g"],102,v=>
      showResult("오차",signed(v-100)+" g",v+" − 100 = <b>"+signed(v-100)+" g</b>. "+(v===100?"딱 맞았어요.":v<100?"가볍게 나왔어요.":"무겁게 나왔어요."),pair(scale(v+" g"),target("중심 100 g",(v-100)*14,0)))),
    step("과녁","한곳에 모이면 정확할까요?","중심에 가까운지는 <b>정확도</b>, 자국끼리 가까운지는 <b>정밀도</b>로 살펴요.","다섯 번 쏜 결과",["옆에 모임","널리 퍼짐","가운데 모임"],0,v=>
      showResult("정밀도",v===1?"낮음":"높음",["촘촘하지만 한쪽으로 치우쳤어요.","평균은 중심에 있어도 한 발씩 보면 많이 빗나가요.","중심 가까이에 촘촘히 모였어요."][v],pair(target("비교용",0,11,"ref"),target("측정 결과",v?0:59,v===1?54:11))),
      "사람이나 장소를 바꿔도 값이 비슷하게 나오는지 보는 걸 재현성이라고 해요.",EX),
    step("오차 종류","같은 쪽으로 밀리나요?","영점이 틀어져 생기는 <b>계통 오차</b>와 매번 달라지는 <b>우연 오차</b>를 견줘요. 기준은 10 g이에요.","원인",["영점이 +2 g","바람에 흔들림"],0,v=>{
      const a=v?[9,11,10,11,9]:[12,12,12,12,12];
      return showResult("평균",mean(a)+" g",a.join(", ")+" g이에요. "+(v?"이번에는 흔들림이 서로 상쇄됐어요.":"여러 번 재도 2 g이 남아요."),pair(scale(a[0]+" g","첫 측정"),graph("다섯 번",a.map(x=>(x-8)/5))));
    }),
    step("눈금","끝의 0도 뜻이 있어요","같은 길이도 자에 따라 기록이 달라요. 믿고 적은 숫자를 마지막 어림 자리까지 세면 <b>유효숫자</b>예요.","자의 한 칸",["1 cm","0.1 cm"],0,v=>{
      const t=(12.3).toFixed(v+1);
      return showResult("유효숫자",3+v+"개","한 자리 더 어림하면 <b>"+t+" cm</b>예요. 끝자리까지 읽었다는 뜻이에요.",path(screen("한 칸",v?"0.1 cm":"1 cm"),doc(t+" cm")));
    },undefined,EX),
    step("반올림","어느 자리에서 올릴까요?","12.376 g을 기록해요. 남길 자리 바로 뒤가 5 이상이면 올리는 <b>반올림</b>을 써요.","남길 자리",["정수","소수 첫째","소수 둘째"],1,v=>{
      const t=(12.376).toFixed(v)+" g";
      return showResult("기록",t,["3이라 버려요.","7이라 3을 4로 올려요.","6이라 7을 8로 올려요."][v],path(scale("12.376 g"),doc(t)));
    },"중간 계산에서는 자릿수를 넉넉히 두고 마지막에 반올림해요."),
    step("읽는 습관","눈을 어디에 둘까요?","물이 유리 벽을 따라 살짝 올라가요. 오목한 수면의 가장 낮은 곳을 눈금과 맞춰 읽어요.","눈높이",["위에서","수면과 나란히","아래에서"],0,v=>{
      const eye=item("person","reader","보는 사람",{h:55,m:v===1?"green":"sun",z:[70,23,0][v]});
      return showResult("읽기",v===1?"나란히":"비스듬히",v===1?"눈금과 수면이 같은 높이에 보여요.":"보는 각도 탓에 눈금과 수면이 어긋나 보여요.",pair(eye,cup("물의 눈금")));
    },undefined,EX),
    step("합치기","두 무게를 더하면요?","두 값의 오차 크기가 각각 2 g, 3 g 이내예요. 부호까지 아는 예로 합의 오차를 살펴봐요.","실제 오차",["+2와 +3","+2와 −3","−2와 −3"],0,v=>{
      const a=v===2?-2:2,b=v?-3:3;
      return showResult("합의 오차",signed(a+b)+" g","("+signed(a)+") + ("+signed(b)+") = "+signed(a+b)+" g이에요. 최대 크기는 2 + 3 = 5 g이에요.",pair(doc(signed(a)+" g"),scale(signed(b)+" g","둘째 오차"),screen("합의 오차",signed(a+b)+" g")));
    })]);

  const sd=a=>Math.sqrt(a.reduce((s,x)=>s+(x-mean(a))**2,0)/(a.length-1));
  const columns=(a,unit=10,mark=a.length-1)=>{
    const B=chart(a,{unit,sp:Math.min(90,450/a.length),tone:i=>i===mark?"sun":"acc"});
    return {B,L:[under(B[0],"첫 값 "+a[0]),above(B.at(-1),"끝 값 "+a.at(-1),{id:"lastValue"})]};
  };
  const repeat=lesson("repeat","여러 번 재서 믿기","같은 추를 여러 번 잰 기록을 읽어요.","평균 표본 표준편차 이상값 신뢰 구간 표준오차",
    [["평균과 흩어짐 구하기",0],["반복 횟수 정하기",2],["튀는 값 확인하기",3],["평균의 흔들림 계산하기",6]],[
    step("평균","똑같이 나눠 볼까요?","높이가 다른 물컵을 고르게 채우듯, 잰 값을 더해 개수로 나누면 <b>평균</b>이에요. 처음 두 값은 9 g과 11 g이에요.","세 번째 값",[7,13,1," g"],10,v=>
      showResult("평균",mean([9,11,v]).toFixed(2)+" g","(9 + 11 + "+v+") ÷ 3 ≈ <b>"+mean([9,11,v]).toFixed(2)+" g</b>이에요.",columns([9,11,v]))),
    step("흩어짐","평균이 같아도 다를까요?","평균에서 떨어진 거리를 각각 제곱해 더해요. 개수보다 하나 작은 수로 나눈 뒤 제곱근을 구하면 <b>표본 표준편차</b>예요.","양끝과 평균의 거리",[0,5,1," g"],2,v=>{
      const a=[10-v,10,10+v];
      return showResult("표준편차",sd(a)+" g",a.join(", ")+" g의 평균은 10 g이에요. √("+2*v*v+" ÷ 2) = <b>"+sd(a)+" g</b>이에요.",columns(a,12,1));
    }),
    step("횟수","두 번이면 충분할까요?","한 번에 2분씩 걸려요. 같은 추를 반복해 재면서 처음 몇 번의 평균이 얼마나 달라지는지 보세요.","측정 횟수",[2,10,1,"번"],3,v=>{
      const a=[12,11,9,9,10,11,8,10,9,11].slice(0,v);
      return showResult("누적 평균",mean(a).toFixed(2)+" g",v*2+"분 걸렸어요. 한 값이 평균에 미치는 몫은 "+v+"분의 1이에요.",pair(time(v/12),graph("잰 순서",a.map(x=>(x-7)/6)),screen("평균",mean(a).toFixed(2)+" g")));
    },"필요한 정밀도와 시간에 따라 횟수를 정해요. 한 번 더 잴 때마다 참값에 가까워지지는 않아요."),
    step("튀는 값","멀리 떨어진 값은 뺄까요?","9, 10, 11, 18 g 중 18 g이 유난히 커요. 이런 <b>이상값</b>을 빼기 전에 기록을 살펴요.","기록 확인",["원인 모름","다른 추였음"],0,v=>{
      const a=v?[9,10,11]:[9,10,11,18];
      return showResult("평균",mean(a)+" g",v?"다른 추의 값은 따로 두고 이유를 남겨요.":"우선 포함해요. 원자료와 저울 상태를 확인하고 다시 재 봐요.",columns(a,9));
    }),
    step("신뢰 구간","평균 양옆에 폭을 더해요","독립적으로 잰 값이 종 모양으로 퍼지고 표준편차가 2 g이라고 알아요. 평균 10 g 양옆에 1.96 × 2 ÷ √횟수만큼 잡아요.","측정 횟수",["4번","16번","64번"],0,v=>{
      const n=4*4**v,e=1.96*2/Math.sqrt(n);
      return showResult("95% 신뢰 구간",(10-e).toFixed(2)+" ~ "+(10+e).toFixed(2)+" g","같은 방식으로 구간을 많이 만들면 약 95%가 전체 평균을 담아요.",pair(bar("왼쪽 끝",100-10*e,"low","acc"),bar("평균 10 g",100,"mid","green"),bar("오른쪽 끝",100+10*e)));
    }),
    step("두 방법","촘촘한 쪽을 고르면 될까요?","10 g짜리 추로 방법을 시험해요. 평균이 기준에 가까운지, 값들이 서로 가까운지 따로 살펴요.","측정 방법",["가","나"],0,v=>{
      const a=v?[11,11,11]:[9,10,11];
      return showResult("표준편차",sd(a)+" g",a.join(", ")+" g이에요. "+(v?"서로 같지만 1 g씩 커요. 영점을 확인해요.":"흩어졌지만 평균은 기준과 같아요."),pair(scale(mean(a)+" g","평균"),target("기준 10 g",v?57:0,v?0:46)));
    }),
    step("평균의 폭","흔들림을 반으로 줄이려면?","한 번 잴 때 표준편차가 4 g이에요. 독립적으로 잰 값의 평균이 흔들리는 정도를 <b>표준오차</b>라고 해요.","횟수",[1,64,1,"번"],4,v=>{
      const e=4/Math.sqrt(v);
      return showResult("표준오차",e.toFixed(2)+" g","4 ÷ √"+v+" ≈ "+e.toFixed(2)+" g이에요. 횟수를 네 배로 늘리면 절반이 돼요.",pair(bar("한 번",160,"single","acc"),bar(v+"번의 평균",40*e)));
    },"영점이 어긋난 만큼은 반복해도 남아요. 평균이 덜 흔들려도 정확하다는 보장은 없어요.")]);

  const trace=(peak,noise)=>{
    const random=rng(42);
    return graph("검출기 신호",seq(39,i=>.21+noise*(random()-.5)*.09+peak*.055*Math.exp(-((i-19)**2)/8)));
  };
  const detection=lesson("detection","얼마나 적게까지 알아낼까","흔들리는 바탕에서 작은 신호를 찾아요.","잡음 검출 한계 LOD ppm ppb 농축 불검출",
    [["신호와 잡음 구별하기",0],["검출 한계 계산하기",2],["작은 단위 바꾸기",3],["불검출 해석하기",6]],[
    step("잡음","작은 소리도 들릴까요?","시끄러운 교실에서 속삭임이 묻히듯, 기계가 읽은 값도 흔들려요. 찾는 성분과 관계없는 흔들림을 <b>잡음</b>이라고 해요.","잡음 크기",[0,4,1,"단계"],2,v=>
      showResult("봉우리 높이","3칸",v?"가운데 봉우리 자체는 같아요. 주변의 흔들림과 견줘 보세요.":"잡음을 없애니 가운데 봉우리만 남아요.",path(cup("시료"),trace(3,v)))),
    step("문턱","어디부터 신호로 볼까요?","찾는 성분이 없는 <b>바탕 시료</b>도 재 봐요. 여기서는 바탕 평균을 뺀 신호가 6칸 이상이면 검출로 정해요.","순신호",[0,10,1,"칸"],4,v=>
      showResult("모형 판정",v>=6?"검출":"불검출",v>=6?"문턱에 닿거나 넘었어요.":"잡음과 구별하기 어려워요. 없다는 뜻은 아니에요.",pair(trace(v,2),bar("문턱 6",90,"limit","steel"),bar("신호 "+v,v*15)))),
    step("검출 한계","문턱을 농도로 바꿔요","<b>검출 한계</b>는 바탕과 구별할 수 있는 낮은 농도예요. 여기선 바탕 표준편차의 3배를 검량선 기울기로 나눠요.","바탕 표준편차",[1,4,1,"칸"],2,v=>
      showResult("검출 한계",3*v/2+" ppm","1 ppm마다 2칸씩 올라요. 3 × "+v+" ÷ 2 = <b>"+3*v/2+" ppm</b>이에요.",path(cup("바탕","steel"),bar("문턱 "+3*v+"칸",v*38),screen("검출 한계",3*v/2+" ppm"))),
      "이 식은 직선 구간에서 쓰는 어림식이에요. 실제 방법에 맞춰 묽은 시료로 확인해요."),
    step("단위","백만과 십억을 구별해요","질량으로 따질 때 <b>ppm</b>은 백만 분의 1, <b>ppb</b>는 십억 분의 1이에요. 같은 양을 더 작은 단위로 세어 봐요.","질량 비율",[1,10,1," ppm"],3,v=>
      showResult("ppb로 바꾸면",num(v*1000)+" ppb","1 kg에 "+v+" mg이 들었어요. 마이크로그램으로는 "+num(v*1000)+" µg이에요.",pair(scale(v+" mg","성분"),screen("같은 양",v*1000+" µg")))),
    step("한 방울","수영장에 한 방울을 섞어요","한 방울을 0.05 mL로 잡아요. 물과 밀도가 같고 고루 섞였다고 보고 전체 부피에서 차지하는 비율을 구해요.","섞은 뒤 부피",[1,5,1,"백만 L"],1,v=>{
      const ppb=.05/(v*1e9)*1e9;
      return showResult("부피 비율",ppb.toFixed(3)+" ppb","0.05 mL를 "+v*10+"억 mL로 나누고 10억을 곱해요.",pair(cup("한 방울","sun",2),item("bucket","pool",v+"백만 L",{w:120+22*v,d:120+22*v,h:96,m:"acc"})));
    },"방울 크기는 액체와 도구에 따라 달라요. 그림 속 용기는 실제 크기 비율과 달라요."),
    step("농축","성분을 작은 부피에 모아요","큰 부피에서 원하는 성분만 붙잡아 작은 부피에 녹이는 <b>농축</b>을 해요. 처음은 1 ppm, 100 mL예요.","마지막 부피",[10,100,10," mL"],20,v=>
      showResult("농축 뒤",(100/v).toFixed(2)+" ppm","성분을 다 회수하고 밀도가 같다면 농도는 약 "+(100/v).toFixed(2)+"배예요.",path(cup("100 mL","teal",90,"before"),cup(v+" mL",v<50?"acc":"teal",.9*v),screen("농도",(100/v).toFixed(2)+" ppm"))),
      "일부가 남거나 다른 성분도 함께 모일 수 있어요. 아는 양을 넣어 얼마나 되찾는지 확인해요."),
    step("결과 읽기","불검출도 한계가 있어요","농도가 2 ppm인 시험용 물을 두 방법으로 재요. 모형에서는 농도가 한계 이상일 때만 검출된다고 해요.","방법의 검출 한계",["1 ppm","3 ppm"],1,v=>
      showResult("판정",v?"불검출":"검출",v?"2 ppm이 들어 있어도 이 방법으로는 구별하지 못해요.":"구별은 해냈어요. 양을 믿고 말할 수 있는지는 따로 확인해요.",path(cup("시험용 물"),screen("한계",1+2*v+" ppm"),doc(v?"불검출":"검출"))),
      "실제 검출 확률은 경계 근처에서 서서히 달라져요. 시료 종류와 검사 과정까지 맞춰 한계를 정해요.")]);

  const electrode=lesson("electrode","전극으로 재기","물속 이온이 바꾼 전압을 읽어요.","유리 전극 pH 수소 이온 전압 로그 교정 표준액",
    [["유리막의 역할 알기",0],["전압 계산하기",1],["두 점으로 맞추기",2],["전극 상태 확인하기",4]],[
    step("유리막","유리 끝이 무엇을 느낄까요?","온도계 끝처럼 물에 담그는 <b>유리 전극</b>은 얇은 유리막 안팎의 수소 이온에 반응해요. 기준 전극과의 전압 차를 읽어요.","바깥 용액",["pH 7","pH 4"],0,v=>
      showResult("수소 이온 활동도",v?"기준의 1,000배":"기준의 1배",v?"pH가 3 낮아지면 수소 이온의 유효 농도는 10³배가 돼요.":"안쪽 용액은 그대로 두고 바깥의 pH 7을 비교 기준으로 삼아요.",path(probe("유리막",v?"sun":"teal"),screen("측정값",v?"pH 4":"pH 7")))),
    step("전압","열 배마다 같은 폭으로 변해요","25°C에서 묽은 용액을 써요. 농도 비를 활동도 비로 보고 기준보다 몇 배인지 <b>상용로그</b>를 취해 59.16 mV를 곱해요.","기준 대비 농도",[1,100,1,"배"],10,v=>{
      const e=59.16*Math.log10(v);
      return showResult("전압 변화",e.toFixed(2)+" mV","59.16 × log₁₀("+v+") ≈ "+e.toFixed(2)+" mV예요. 100배는 열 배 변화가 두 번이에요.",path(probe("수소 이온"),screen("전압 변화",e.toFixed(2)+" mV"),bar("전압 크기",e*1.4)));
    },"수소 이온 활동도가 높을수록 전압이 커지게 연결한 이상적인 전극이에요. 온도에 따라 기울기가 달라져요."),
    step("두 점","아는 두 점으로 눈금을 맞춰요","<b>교정</b>은 기준에 맞춰 눈금을 정하는 일이에요. 표준액 pH 4에서 180 mV, pH 7에서 6 mV가 나왔어요.","시료 전압",[6,180,6," mV"],64,v=>{
      const slope=(180-6)/(7-4),ph=7-(v-6)/slope;
      return showResult("시료 pH",ph.toFixed(2),"pH가 1 오르면 "+slope+" mV 내려가요. 7 − ("+v+" − 6) ÷ 58 ≈ "+ph.toFixed(2)+"예요.",pair(cup("pH 4","sun",63,"acid"),probe("시료"),cup("pH 7","teal",63,"neutral")));
    }),
    step("골라 재기","소금물에서 무엇을 잴까요?","특정 이온에 더 민감한 막을 쓰는 <b>이온 선택성 전극</b>이 있어요. 나트륨 이온을 재는 전극을 골라 보세요.","전극",["pH용","나트륨용","불화물용"],0,v=>
      showResult("주로 느끼는 이온",["수소","나트륨","불화물"][v],v===1?"맞아요. 나트륨 표준액으로 눈금도 맞춰요.":"막이 주로 반응하는 이온이 달라요.",path(cup("소금물"),probe("선택한 전극",["acc","sun","violet"][v]),screen("대상",["H⁺","Na⁺","F⁻"][v]))),
      "다른 이온에도 조금 반응할 수 있어요. 함께 들어 있는 물질도 확인해요.",EX),
    step("보관","유리막이 마르지 않게 해요","일반적인 복합 pH 전극은 끝이 촉촉해야 해요. 사용 뒤 깨끗이 헹군 전극을 어디에 둘까요?","장기 보관",["빈 컵","증류수","지정 보관액"],0,v=>
      showResult("보관 상태",["건조 위험","성분 유출 우려","권장 조건"][v],["유리막이 마르면 반응이 느려질 수 있어요.","오래 담가 두면 전극 안의 염이 빠져나갈 수 있어요.","이 전극의 설명서가 정한 보관액에 끝을 담가요."][v],pair(item("analysis4Cup","probe","전극",{probe:1,h:190,fill:v?60:0,m:v===2?"teal":"steel"}),time(.85))),undefined,EX),
    step("눈금 확인","다른 기구도 기준과 견줘요","저울에는 질량을 아는 추를 올려요. 온도계는 온도가 일정한 물에서 기준 온도계와 나란히 읽어요.","확인할 도구",["저울","온도계"],0,v=>{
      const a=v?25:100,b=v?24.5:101,u=v?" °C":" g";
      return showResult("잰 값 − 기준",signed(b-a)+u,"기준 "+a+u+"과 비교했어요. 허용 범위를 벗어나면 원인을 확인해요.",pair(doc("기준 "+a+u),v?probe("같은 물"):scale(b+u),screen("읽은 값",b+u)));
    }),
    step("느린 반응","숫자가 아직 움직이나요?","pH 7에서 pH 4 표준액으로 옮겨요. 막에 찌꺼기가 끼면 새 값에 이르기까지 시간이 더 걸릴 수 있어요.","막 상태",["깨끗함","찌꺼기"],1,v=>{
      const a=seq(21,i=>Math.exp(-i/(v?10:2)));
      return showResult("20초 뒤 pH",(4+3*a.at(-1)).toFixed(2),"반응을 단순화한 모형이에요. "+(v?"지침에 따라 세척한 뒤 다시 교정해요.":"표준액 값에 가까워졌어요."),path(probe("pH 4","sun",!!v),graph("시간에 따른 변화",a,v?"busy":"ok")));
    })]);

  const realtest=lesson("realtest","실제 검사는 이렇게 해요","시료부터 보고서까지 검사 기록을 따라가요.","수돗물 식품 첨가물 미세먼지 필터 검사 기록 기준치 보고서",
    [["물과 식품 검사 살펴보기",0],["공기 중 농도 구하기",2],["장비와 기록 확인하기",3],["기준과 결과 전하기",5]],[
    step("수돗물","맑으면 검사가 끝났을까요?","건강검진처럼 수돗물도 여러 항목을 나눠 봐요. <b>탁도</b>는 물이 얼마나 흐린지, pH는 산성과 염기성의 정도를 알려 줘요.","검사 항목",["탁도","pH","잔류 염소"],0,v=>
      showResult("살펴볼 것",["흩어진 빛","전압","반응한 색"][v],["물속 알갱이가 빛을 얼마나 흩뜨리는지 재요.","교정한 유리 전극을 물에 담가요.","남아 있는 소독 성분에 반응하는 시약으로 색을 내요."][v],path(cup("수돗물"),v===1?probe("유리 전극"):cup(v?"색 반응":"탁도 시료",v?"violet":"steel",70,"test"),doc(["탁도","pH","잔류 염소"][v]))),undefined,EX),
    step("식품 색소","같은 때에 나온 색소일까요?","음료 속 <b>첨가물</b>인 색소를 관으로 나눠요. 같은 조건에서 표준 색소의 봉우리는 3분에 나왔어요.","음료의 봉우리",["3분","5분"],1,v=>{
      const t=3+2*v,peak=k=>seq(41,i=>.08+.84*Math.exp(-((i-5*k)**2)/3));
      return showResult("시간 차",t-3+"분",v?"시간이 달라요. 다른 색소인지 더 살펴요.":"후보예요. 빛을 흡수하는 무늬도 견줘야 해요.",pair(item("monitor","ref","표준 3분",{data:peak(3),w:203,h:145}),graph("음료 "+t+"분",peak(t))));
    }),
    step("공기","거름종이가 얼마나 무거워졌나요?","먼지를 모으기 전후에 같은 조건에서 거름종이를 재요. 늘어난 질량을 통과한 공기 20 m³로 나눠요.","늘어난 질량",[100,600,20," µg"],300,v=>
      showResult("먼지 농도",v/20+" µg/m³",v+" µg ÷ 20 m³ = <b>"+v/20+" µg/m³</b>예요.",path(doc("거름종이"),scale("+"+v+" µg","증가량"),screen("1 m³당",v/20+" µg")))),
    step("장비 선택","색소가 둘이면 어떻게 할까요?","음료 속에 비슷한 색을 띠는 두 성분이 있어요. 각각 얼마나 들었는지 알려면 어떤 장비로 시작할까요?","첫 장비",["저울","분리용 관","pH 전극"],0,v=>
      showResult("첫 단서",["전체 무게","나뉜 봉우리","산성 정도"][v],["무게만으로 두 색소의 양을 나누기 어려워요.","잘 나뉘었어요. 각 봉우리 넓이를 해당 색소의 검량선과 견줘요.","산성 정도로 두 색소의 양을 가려낼 수 없어요."][v],path(cup("음료","violet"),[scale("100 g"),graph("분리 결과",[0,0,.8,.1,0,0,.5,0,0]),probe("pH 전극")][v])),undefined,EX),
    step("검사 기록","숫자를 잘못 옮겼어요","시료 번호와 시각, 담당자, 기계의 원자료를 연결해 둬요. 보고서에 값을 잘못 적었다면 어떻게 고칠까요?","수정 방법",["덮어쓰기","이력 남기기"],0,v=>
      showResult("추적 가능성",v?"확인 가능":"확인 어려움",v?"원본을 보존하고 누가 언제 왜 고쳤는지 남겨요. 다른 사람이 대조해요.":"이전 값이 사라져 실수와 조작을 구별하기 어려워요.",path(doc("원자료"),item("safe","archive",v?"원본 보존":"원본 사라짐",{icon:v?"lock":"x",m:v?"green":"bad"}),item("person","review","검토자",{h:85}))),undefined,EX),
    step("기준 비교","같은 단위로 바꿔 견줘요","연습용 음료의 가상 기준은 색소 50 mg/L 이하예요. 결과가 µg/L라서 1,000으로 나눠야 해요.","검사 결과",[30000,70000,1000," µg/L"],52000,v=>{
      const c=v/1000;
      return showResult("기준 대비",c*2+"%",c+" mg/L예요. "+(c===50?"기준과 같아 ‘이하’에 들어가요.":c>50?"기준보다 "+(c-50)+" mg/L 높아요.":"기준보다 "+(50-c)+" mg/L 낮아요."),pair(bar("기준 50",125,"limit","steel"),bar("결과 "+c,c*2.5,"result",c>50?"bad":"green")));
    },"실제 규정값이 아니에요. 경계에 가까우면 측정의 불확실성과 정해진 판정 절차도 확인해요."),
    step("결과 전달","어디까지 말할 수 있을까요?","수돗물 한 병을 검사했더니 불검출이에요. 검출 한계는 2 µg/L예요.","보고 내용",["전혀 없음","한계와 함께","지역 전체 안전"],0,v=>
      showResult("보고서",v===1?"범위 명시":"다시 쓰기",["한계보다 적은 양은 놓칠 수 있어요.","‘이번 시료에서 해당 성분은 불검출(검출 한계 2 µg/L)’이라고 써요.","한 병의 한 항목으로 지역 전체를 판단할 수 없어요."][v],path(cup("이번 시료"),doc(["0으로 단정","한계 표시","전체로 확대"][v]),item("monitor","report","검토",{icon:v===1?"check":"x",c:v===1?LED.ok:LED.bad}))),undefined,EX)]);
  return [errors,repeat,detection,electrode,realtest];
})();
