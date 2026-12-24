"use strict";

SIZE.game4Bike=[146,38,92];
ART.game4Bike=(w,d,h,o)=>{
  const ink="#24304a", paint=mat(o)[1], tube=(points,c=paint,t=5)=>line(points.map(([u,v])=>[u,19,v]),c,t);
  let s="";
  for(const u of [27,119]){
    const rim=r=>seq(33,i=>[u+r*Math.cos(i*Math.PI/16),26+r*Math.sin(i*Math.PI/16)]);
    s+=tube(rim(24),ink,5)+tube(rim(21),"#fff",2);
    for(let i=0;i<8;i++) s+=tube([[u,26],rim(20)[4*i]],"#93a3b6",1);
  }
  return s+tube([[27,26],[65,26],[100,68],[52,61],[27,26]])+tube([[65,26],[49,71]])+
    tube([[119,26],[97,79],[108,86]],ink,4)+tube([[39,72],[59,72]],ink,7)+
    line([[108,6,86],[108,32,86]],ink,5)+tube([[27,26],[65,22],[65,30],[27,26]],ink,2)+
    tube([[58,36],[72,16],[78,16]],ink,3);
};

SIZE.game4Ballot=[98,78,108];
ART.game4Ballot=(w,d,h,o)=>{
  const z=h-39;
  return cube(0,0,0,w,d,z,mat(o))+
    onF(12,12,w-24,z-24,d,"#fff")+word(o.label,"F",w/2,d,z/2,22,"#24304a")+
    cube(-3,-3,z,w+6,d+6,8,MAT.navy)+onT(15,d/2-5,w-30,10,z+8,"#101a30")+
    cube(23,d/2-2,z+8,w-46,4,31,MAT.white)+ico("check","F",w/2,d/2+2,z+23,24,MAT.green[2],3);
};

const [SIGNALING,AUCTION,VOTING,MATCHING,BRAESS]=(()=>{
  // 같은 계산에서 조작 풀이와 그림, 위쪽 숫자를 함께 만들어요.
  const lesson=(id,title,sub,key,init,acts,goals,rows)=>{
    const steps=rows.map(([n,h,b,r,view])=>({
      n,h,b:"<p>"+b+"</p>",r,k:"직접 해보기",
      c:S=>{const a=view(S); return ctl(a.control)+"<p>"+a.note+"</p>";},
      scene:S=>view(S).scene
    }));
    return {id,title,sub,key,legend:SIM,init:()=>({step:0,...init}),enter:S=>Object.assign(S,init),
      acts,goals,steps,hud:S=>rows[S.step][4](S).hud};
  };
  const showView=(control,note,scene,label,value,extra=[])=>({control,note,scene,hud:[[label,value,1],...extra]});
  const choose=(S,k,t,a)=>picks(t,k,a,S[k]);
  const slide=(S,k,t,min,max,by,unit)=>range(t,k,S[k],min,max,by,S[k]+unit,min+unit,max+unit);
  const lineup=(items,flow=false)=>{
    const B=items.map(([art,key,,m,o],i)=>part(art,key,(i-(items.length-1)/2)*202,0,{m,...o}));
    return {B,L:B.map((b,i)=>(i%2?above:under)(b,items[i][2],{tone:b.m==="sun"?"sun":b.m==="bad"?"bad":"mute"})),
      W:flow?B.slice(1).map((b,i)=>link(B[i],b,{flow:go2()})):[]};
  };
  const person=(id,t,m)=>["person",id,t,m,{h:95}];
  const bar=(id,t,m,h)=>["bar",id,t,m,{h:5+h,grow:1}];
  const bike=(i,t,m)=>["game4Bike","bike"+i,t,m];
  const cash=v=>num1(v)+"만 원";
  const SIGNALING=(()=>{
    
    const stock=k=>{
      let list=[20,40,60,80];
      for(let i=0;i<k;i++){const price=mean(list); list=list.filter(v=>v*.8<=price);}
      return list;
    };
    return lesson("signaling","속을 모를 때","겉이 같은 자전거 두 대를 놓고, 믿을 만한 단서를 찾아봐요.","정보 비대칭 역선택 신호 보증",
      {peek:0,count:5,round:0,warranty:0,bonus:4,reviews:1,skill:0},
      {next:S=>S.round=(S.round+1)%4},
      [["평균값과 떠나는 물건",1],["거래가 줄어드는 고리",2],["믿을 만한 신호",4],["후기와 자격증",5]],[
      ["두 자전거","겉만 보고 고를 수 있을까요?","똑같이 칠한 중고 자전거 두 대가 있어요. 주인은 어느 쪽에 수리가 필요한지 알아요. 사는 사람도 알까요?",
       "거래하는 두 쪽이 아는 게 다른 상황을 <b>정보 비대칭</b>이라고 해요.",S=>
       showView(choose(S,"peek","누구 눈으로 볼까요?",["사는 사람","주인"]),S.peek?"주인은 왼쪽 자전거의 기어가 자꾸 빠진다는 걸 알아요.":"페인트만 보면 두 대를 구별하기 어려워요.",
       lineup([bike(0,S.peek?"수리 필요":"가",S.peek?"bad":"acc"),bike(1,S.peek?"튼튼해요":"나","acc")]),"상태를 아는 쪽","주인")],
      ["평균값","튼튼한 자전거가 떠날까요?","튼튼하면 60만 원, 낡으면 20만 원 값어치예요. 열 대 중 하나를 뽑는 셈으로 평균값을 줘요. 튼튼한 쪽은 50만 원부터 팔아요.",
       "좋은 물건부터 빠져나가 나쁜 물건이 남는 현상을 <b>역선택</b>이라고 해요.",S=>{
        const v=(60*S.count+20*(10-S.count))/10;
        return showView(slide(S,"count","튼튼한 자전거",1,9,1,"대"),"("+S.count+" × 60 + "+(10-S.count)+" × 20) ÷ 10 = "+cash(v)+". 튼튼한 쪽은 "+(v<50?"떠나요.":"남아요."),
        lineup([bike(1,"튼튼 "+S.count+"대",v<50?"off":"green"),["bucket","pay",cash(v),"sun",{n:v/4|0,max:15}],bike(0,"낡음 "+(10-S.count)+"대","card")]),"제시한 값",cash(v));
       }],
      ["줄어든 시장","남은 물건으로 다시 계산해요","이번엔 20·40·60·80만 원짜리가 한 대씩 있어요. 평균값이 자기 자전거 값의 80%보다 낮으면 다음 장에 안 나와요.",
       "시장 앱(money)에서는 사려는 양과 팔려는 양이 가격에 따라 어떻게 바뀌는지 살펴봐요.",S=>{
        const a=stock(S.round),v=mean(a);
        return showView(act("next",S.round===3?"처음으로":"다음 장 열기"),a.length===1?"한 대만 남아 더는 평균이 내려가지 않아요.":cash(a.at(-1))+"짜리가 빠져요. 다음 평균도 내려가겠죠?",
        lineup(a.map((x,i)=>bar("stock"+i,cash(x),x*.8>v?"bad":"acc",x*2))),"평균값",cash(v),[["남은 수",a.length+"대"]]);
       }],
      ["보증서","고장 나면 고쳐 줄게요","수리비는 10만 원이에요. 튼튼한 자전거는 열 대 중 한 대, 낡은 건 열 대 중 여섯 대가 고장 난다고 해 봐요.",
       "약속을 지킬 가게인지, 어떤 고장까지 고쳐 주는지도 살펴봐요.",S=>{
        const k=S.warranty;
        return showView(choose(S,"warranty","수리비를 낼 사람",["손님","가게"]),(k?"가게":"손님")+"가 한 대당 평균 1만 원 또는 6만 원을 부담해요.",
          lineup([bike(1,"튼튼 10%","green"),k?["doc","guarantee","보증서","sun",{w:70,h:94}]:person("buyer","손님","acc"),bike(0,"낡음 60%","card")]),"가게 부담 차이",cash((.6-.1)*10*k));
       }],
      ["신호의 비용","따라 하기엔 비싼 약속","보증을 붙이면 더 받을 돈에서 평균 수리비를 빼요. 튼튼한 쪽은 1만 원, 낡은 쪽은 6만 원이 들어요.",
       "한쪽만 감당하기 쉬운 행동은 숨은 차이를 알리는 <b>신호</b>가 될 수 있어요.",S=>{
        const a=S.bonus-1,b=S.bonus-6;
        return showView(slide(S,"bonus","더 받는 돈",0,8,1,"만 원"),a<=0?"튼튼한 쪽도 이득이 없어요.":b<0?"튼튼한 쪽만 이득이라 보증이 좋은 단서예요.":b===0?"낡은 쪽도 손해 없이 따라 할 수 있어요.":"양쪽 다 보증을 붙이는 게 이득이에요.",
          lineup([bar("good","튼튼 "+cash(a),a<0?"bad":"green",20*Math.abs(a)),bar("poor","낡음 "+cash(b),b<0?"bad":"green",20*Math.abs(b))]),"막대 높이","손익의 크기");
       }],
      ["별점과 후기","별 다섯 개짜리 가게 두 곳","두 가게 모두 지금까지 별 다섯 개만 받았어요. 새 손님이 별 하나를 주면 평균이 얼마나 흔들릴까요?",
       "후기가 많아도 골라서 올렸다면 치우칠 수 있어요. 실제 구매 기록도 살펴봐요.",S=>{
        const n=[1,19][S.reviews],v=(5*n+1)/(n+1);
        return showView(choose(S,"reviews","기존 후기",["1개","19개"]),"("+n+" × 5 + 1) ÷ "+(n+1)+" = "+v+"점이에요. 후기가 적을수록 한 표의 힘이 커요.",
          lineup([["phone","review","별 1개","bad",{icon:"star"}],["laptop","shop",n+1+"개","acc",{ui:"blank",text:v+"점"}]],true),"새 평균",v+"점");
       }],
      ["자격증","졸업장은 무엇을 보여 줄까요?","자전거 수리점을 열려고 해요. 자격증을 따면 일감이 5건 늘고, 준비하는 동안 하루에 한 건씩 놓쳐요.",
       "졸업장도 끈기를 알리는 신호가 될 수 있어요. 배우는 과정에서 실력 자체가 늘기도 해요.",S=>{
        const d=[2,7][S.skill];
        return showView(choose(S,"skill","시험 준비 기간",["숙련자 2일","초보자 7일"]),"일감이 "+Math.abs(5-d)+"건 "+(d<5?"늘어요.":"줄어요.")+" 같은 시험도 준비 부담은 달라요.",
          lineup([person("worker",S.skill?"초보자":"숙련자","acc"),["clock","time",d+"일","navy",{t:d/8}],["doc","cert","자격증","sun",{w:60,h:80}]],true),"일감 변화",(5-d)+"건");
       }]
    ]);
  })();

  const AUCTION=(()=>{
    const bids=(a,hide=false)=>lineup(a.map((v,i)=>["mail","bid"+i,["나","봄","솔"][i]+" "+(hide?"?":v),!hide&&i===a.lastIndexOf(Math.max(...a))?"sun":"white",{w:90,h:62}]));
    const trial=memo(n=>{
      const r=rng(47),a=seq(5000,()=>seq(n,r).sort((x,y)=>y-x));
      return [mean(a.map(v=>v[0]*(n-1)/n)),mean(a.map(v=>v[1]))];
    });
    const cond="n명의 개인 값이 서로 독립이고 0~1에 고르게 퍼져요. 다들 평균 이익을 가장 크게 노려요.";
    return lesson("auction","경매","같은 물건도 얼마를 내는 규칙인지에 따라 부를 값이 달라져요.","입찰 낙찰 봉투 경매 수입 동등 승자의 저주",
      {tick:0,open:0,high:0,bid:7,n:4,cut:0,stop:8},{raise:S=>S.tick=(S.tick+1)%5},
      [["공개 경매와 봉투",0],["1등 값과 2등 값",2],["평균 수입 비교",4],["승자의 저주",5]],[
      ["올려 부르기","마지막까지 손을 든 사람","장터에 기타 한 대가 나왔어요. 4만 원에서 1만 원씩 올려요. 각자 정한 한도를 넘으면 손을 내려요.",
       "물건을 사겠다고 값을 내는 걸 <b>입찰</b>, 주인이 정해지는 걸 <b>낙찰</b>이라고 해요.",S=>{
        const v=4+S.tick,a=[5,7,9],left=a.filter(x=>x>=v).length;
        return showView(act("raise",left===1?"다시 시작":"1만 원 올리기"),left===1?"한도가 9만 원인 솔만 남아 "+cash(v)+"에 사요.":"회색은 손을 내린 사람이에요. "+left+"명이 남았어요.",
          lineup(a.map((x,i)=>person("p"+i,["나","봄","솔"][i]+" "+x+"만",x<v?"off":"acc"))),"현재 가격",cash(v));
       }],
      ["봉투 열기","한 번만 적어서 내요","서로 볼 수 없게 봉투에 넣어요. 가장 큰 값을 쓴 사람이 기타를 받아요. 얼마를 낼지는 규칙에 달렸어요.",
       "다른 사람의 봉투를 보고 내 값을 고칠 기회는 없어요.",S=>{
        const a=[7,5,9],v=[...a].sort((x,y)=>y-x);
        return showView(choose(S,"open","봉투와 규칙",["닫기","1등 값","2등 값"]),S.open?"솔이 이겨서 "+cash(v[S.open-1])+"을 내요.":"봉투를 열어 두 규칙을 견줘 보세요.",bids(a,!S.open),"낼 돈",S.open?cash(v[S.open-1]):"미정");
       }],
      ["2등 값","내게는 7만 원짜리예요","이기면 상대 최고값을 내요. 동점이면 내가 져요.",
       "내 가치를 적으면 그보다 쌀 때만 사요. 더 유리한 입찰은 없어요.",S=>{
        const a=[S.bid,5,6+S.high*2],v=Math.max(...a.slice(1)),win=S.bid>v;
        return showView(slide(S,"bid","내 입찰",4,10,1,"만 원")+choose(S,"high","솔의 입찰",["6만","8만"]),win?"낙찰! 7 − "+v+" = "+cash(7-v)+"이 남아요.":v<7?"1만 원을 벌 기회를 놓쳤어요.":"비싸게 살 일을 피했어요.",bids(a),"내 이익",cash(win?7-v:0));
       }],
      ["1등 값","이제 내가 쓴 만큼 내요",cond+" 1등 값을 내면 균형에서 자기 값의 <b>(n−1)/n</b>만 적어요.",
       "너무 낮추면 이기기 어렵고, 너무 높이면 남는 게 적어요. 경쟁자가 늘수록 덜 깎아요.",S=>{
        const v=.8*(S.n-1)/S.n;
        return showView(slide(S,"n","참가자",2,8,1,"명"),"내 값이 0.8이면 0.8 × "+(S.n-1)+"/"+S.n+" ≈ "+v.toFixed(3)+"을 적어요.",
          lineup([["crowd","group",S.n+"명","steel",{n:S.n}],bar("value","내 값 0.8","acc",160),bar("offer","입찰 "+v.toFixed(3),"sun",v*200)]),"깎는 비율",pct(1/S.n));
       }],
      ["평균 수입","파는 사람은 어느 쪽이 좋을까요?",cond+" 두 방식의 균형 입찰로 같은 경매를 5천 번 돌려요.",
       "이 조건에서만 두 평균이 같다고 볼게요. 실제로 뽑은 값의 평균에는 작은 차이가 생겨요.",S=>{
        const a=trial(S.n);
        return showView(slide(S,"n","참가자",2,8,1,"명"),"두 방식 모두 이론상 평균 수입은 (n−1)/(n+1)이에요.",
          lineup(a.map((x,i)=>bar("avg"+i,(i+1)+"등 값 "+x.toFixed(3),i?"acc":"sun",x*240))),"이론상 평균",((S.n-1)/(S.n+1)).toFixed(3));
       }],
      ["승자의 저주","상자 속 구슬은 몇 개일까요?","구슬은 개당 1만 원이에요. 나는 12개, 봄은 9개, 솔은 7개로 봐요. 1등 값을 내요.",
       "다들 같은 값에 되팔 때 혼자 높게 봐서 이기고도 잃는 게 <b>승자의 저주</b>예요.",S=>{
        const v=12-S.cut;
        return showView(slide(S,"cut","내 예상에서 빼기",0,4,1,"만 원"),"열어 보니 10개예요. "+(v>9?"내 이익은 10 − "+v+" = "+cash(10-v)+"이에요.":"9만 원 이하라 봄이 가져가요. 동점은 봄이 이겨요."),
          lineup([["pack","box","실제 10개","card",{w:90,d:76,h:64,text:"?"}],bar("mine","나 "+v+"만",v>9?"sun":"acc",v*13),bar("spring","봄 9만",v<=9?"sun":"acc",117)]),"내 이익",cash(v>9?10-v:0));
       }],
      ["꽃 경매","이번엔 가격을 내려요","꽃 한 다발이 10만 원부터 1만 원씩 내려가요. 먼저 멈춘 사람이 그 값을 내요. 내 한도는 9만 원, 봄은 7만 원에 멈춰요.",
       "남이 먼저 사면 끝나요. 미리 멈출 값을 정하면 1등 값 봉투 경매와 같은 고민을 하게 돼요.",S=>{
        const v=Math.max(7,S.stop);
        return showView(slide(S,"stop","내가 멈출 가격",5,9,1,"만 원"),S.stop>7?"내가 사서 "+cash(9-v)+"만큼 남아요.":"봄이 먼저 사요. 동시에 누르면 봄이 이겨요.",
          lineup([["clock","down","10만부터","sun",{t:(10-v)/5}],["monitor","price",S.stop>7?"내가 구매":"봄이 구매","navy",{text:v+"만"}]],true),"멈춘 값",cash(v));
       }]
    ]);
  })();

  const VOTING=(()=>{
    const names=["강","숲","섬"],ids=[0,1,2],pairs=[[0,1],[1,2],[2,0]];
    const ballots=(a=4,b=3,c=2,cycle=false)=>[...Array(a).fill("012"),...Array(b).fill("120"),...Array(c).fill(cycle?"201":"210")];
    const tally=(a,allowed=ids,points=false)=>ids.map(i=>allowed.includes(i)?a.reduce((s,r)=>s+(points?2-r.indexOf(i):Number(+[...r].find(x=>allowed.includes(+x))===i)),0):0);
    const rank=v=>ids.slice().sort((i,j)=>v[j]-v[i]||i-j);
    const winner=v=>names[rank(v)[0]];
    const result=(c,t,v,u="표",allowed=ids,boxes=false)=>{
      const sc=lineup(v.map((x,i)=>boxes?["game4Ballot","box"+i,names[i]+" "+x+u,i===rank(v)[0]?"sun":"teal",{label:names[i]}]:bar("vote"+i,names[i]+" "+(allowed.includes(i)?x+u:"제외"),!allowed.includes(i)?"off":i===rank(v)[0]?"sun":"teal",x*150/Math.max(...v))));
      return showView(c,t,sc,"선택된 곳",winner(v));
    };
    const rules=(a,k)=>k===0?tally(a):k===1?tally(a,rank(tally(a)).slice(0,2)):tally(a,ids,true);
    const methods=["한 표","결선","점수"];
    const profile="4명은 강›숲›섬, 3명은 숲›섬›강, 2명은 섬›숲›강 순으로 좋아해요.";
    return lesson("voting","모두의 선택 모으기","소풍 장소 세 곳을 두고, 표를 세는 방법을 바꿔 봐요.","다수결 콩도르세 결선 보르다 전략 투표 애로",
      {place:0,pair:0,stage:0,group:0,a:4,move:0,method:0},{},
      [["가장 많은 표와 과반",0],["돌고 도는 다수",1],["결선과 순위 점수",2],["전략 투표",5]],[
      ["한 사람 한 표","가장 많은 표면 충분할까요?","강 3표, 숲 3표, 섬 2표예요. 마지막 한 표를 던져 보세요. 여기선 동점이면 강, 숲, 섬 순서로 뽑아요.",
       "가장 많은 표를 얻어도 절반을 넘는 <b>과반</b>에 못 미칠 수 있어요.",S=>{
        const v=tally([...ballots(3),String(S.place)]);
        return result(choose(S,"place","내 한 표",names),S.place===2?"세 곳이 같아 미리 정한 순서로 강이 뽑혀요.":"9명 중 "+Math.max(...v)+"명이 고른 곳이에요. 나머지 5명은 다른 곳에 표를 줬어요.",v,"표",ids,true);
       }],
      ["도는 다수","둘씩 붙이면 누가 이길까요?","세 친구가 강›숲›섬, 숲›섬›강, 섬›강›숲 순으로 좋아해요. 두 곳 중 앞에 쓴 곳에 한 표씩 줘요.",
       "각자 순위는 또렷한데 다수의 선택은 돌아요. <b>콩도르세의 역설</b>이에요.",S=>{
        const p=pairs[S.pair],v=tally(ballots(1,1,1,true),p);
        return result(choose(S,"pair","두 곳씩 대결",pairs.map(q=>q.map(i=>names[i]).join("·"))),winner(v)+" 쪽이 2표예요. 세 대결을 이으면 강 → 숲 → 섬 → 강으로 돌아요.",v,"표",p);
       }],
      ["결선 투표","한 곳을 지우면 표가 옮겨요",profile+" 1차 상위 두 곳만 남겨요.",
       "결선에서는 떨어진 곳을 좋아했던 사람의 다음 선택이 중요해져요.",S=>{
        const a=ballots(),p=S.stage?rank(tally(a)).slice(0,2):ids;
        return result(choose(S,"stage","어디까지 셀까요?",["1차","결선"]),S.stage?"섬의 두 표가 숲으로 가서 숲이 과반을 얻어요.":"강이 앞서고 섬이 떨어져요.",tally(a,p),"표",p);
       }],
      ["순위 점수","두 번째 선택도 세어 봐요",profile+" <b>보르다 방식</b>으로 1·2·3등에 2·1·0점을 줘요.",
       "첫 손에 꼽히지 않아도 여러 사람의 두 번째라면 점수가 쌓여요.",S=>{
        const n=[4,7,9][S.group],v=rules(ballots().slice(0,n),2);
        return result(choose(S,"group","앞에서부터 더하기",["4명","7명","9명"]),S.group===2?"숲은 4 × 1 + 3 × 2 + 2 × 1 = "+v[1]+"점이에요.":n+"명의 점수를 합치면 "+n*3+"점이에요.",v,"점");
       }],
      ["규칙 비교","강을 좋아하는 친구가 더 오면?","강›숲›섬 무리의 크기만 바꿔요. 숲›섬›강은 3명, 섬›숲›강은 2명이에요. 동점은 강부터 뽑아요.",
       "순위표 한 장으로도 무엇을 세는지에 따라 당선자가 바뀔 수 있어요.",S=>{
        const a=ballots(S.a),w=methods.map((_,i)=>winner(rules(a,i)));
        return showView(slide(S,"a","강이 첫째인 사람",4,9,1,"명"),new Set(w).size===1?"세 방식이 같은 곳을 골라요.":"결과가 갈려요. 점수 방식에선 숲이 2등 표도 받아요.",
          lineup(w.map((x,i)=>person("rep"+i,methods[i]+" · "+x,["acc","green","violet"][names.indexOf(x)]))),"전체 인원",a.length+"명");
       }],
      ["전략 투표","좋아하는 섬 대신 숲에 찍으면?","강 4명, 숲 3명은 그대로 찍어요. 섬›숲›강 순으로 좋아하는 두 친구가 함께 표를 옮겨 봐요.",
       "결과를 예상해 가장 좋아하는 곳과 다른 곳에 표를 주는 걸 <b>전략 투표</b>라고 해요.",S=>
        result(choose(S,"move","두 친구의 표",["섬에","숲에"]),S.move?"가장 싫은 강 대신 두 번째인 숲에 가요.":"마음대로 찍었더니 둘이 가장 싫어하는 강에 가요.",tally(ballots(4,S.move?5:3,S.move?0:2)),"표",ids,true)],
      ["조건 고르기","어떤 표를 살릴까요?",profile+" 첫째만 볼지, 탈락한 표를 옮길지, 순위를 더할지 골라요.",
       "애로의 정리에 따르면 후보가 셋 이상일 때 어떤 순위표든 받아 만장일치, 두 후보 밖의 영향 배제, 독재자 없기를 다 지키며 전체 순위를 매길 수는 없어요.",S=>
        result(choose(S,"method","집계 방식",methods),["1등으로 꼽은 사람만 세요.","섬을 빼고 다시 세요.","꼴찌와 둘째도 구별해요."][S.method],rules(ballots(),S.method),S.method===2?"점":"표",S.method===1?[0,1]:ids)]
    ]);
  })();

  const MATCHING=(()=>{
    const kids=["나리","다온","라온","마루"],clubs=["연극","과학","사진","요리"],ids=[0,1,2,3];
    const K=["0123","1023","0231","2310"],C=["1023","0132","3201","2301"];
    const order=(r,n)=>[...r].map(i=>n[i]).join(" › ");
    // 한 바퀴 안에서는 직전까지 자리가 없던 쪽만 제안해요.
    function run(reverse=false,students=K){
      const a=reverse?C:students,b=reverse?students:C;
      const held=ids.map(()=>-1),next=ids.map(()=>0),frames=[{pair:held.slice(),log:"아직 아무도 지원하지 않았어요."}];
      while(held.includes(-1)){
        const free=ids.filter(i=>!held.includes(i)),log=[];
        for(const i of free){
          const j=+a[i][next[i]++],old=held[j];
          if(old<0||b[j].indexOf(i)<b[j].indexOf(old)) held[j]=i;
          log.push((reverse?clubs:kids)[i]+"→"+(reverse?kids:clubs)[j]);
        }
        frames.push({pair:reverse?held.slice():ids.map(i=>held.indexOf(i)),log:log.join(", ")});
      }
      return frames;
    }
    const frames=run(),stable=frames.at(-1).pair,other=run(true).at(-1).pair,initial=[2,1,3,0];
    const blocks=(p,i,j)=>K[i].indexOf(j)<K[i].indexOf(p[i])&&C[j].indexOf(i)<C[j].indexOf(p.indexOf(j));
    const count=p=>ids.flatMap(i=>ids.filter(j=>blocks(p,i,j))).length;
    const palette=["acc","green","violet","sun"];
    const draw=(p,who=-1,target=-1,reverse=false)=>{
      const B=[],L=[],W=[];
      ids.forEach(i=>{
        const u=(i-1.5)*98;
        const a=part("person","kid"+i,u-102,-u-102,{h:74,m:who===i?"sun":palette[i]});
        const b=part("tower","club"+i,u+102,-u+102,{w:68,d:62,h:78,m:target===i?"sun":p.includes(i)?palette[p.indexOf(i)]:"off"});
        B.push(a,b); L.push(above(a,kids[i]),under(b,clubs[i]));
      });
      p.forEach((j,i)=>{
        if(j<0)return;
        const path=[[(i-1.5)*98-76,(1.5-i)*98-76,2],[(j-1.5)*98+64,(1.5-j)*98+64,2]];
        W.push({p:reverse?path.reverse():path,tone:who===i?"sun":"acc",flow:go2(2,"sun",1)});
      });
      return {B,L,W};
    };
    const selectPair=(S,p)=>{
      const i=S.kid,j=S.club,yes=blocks(p,i,j),r=K[i].indexOf(p[i]),t=C[j].indexOf(p.indexOf(j));
      return showView(choose(S,"kid","학생",kids)+choose(S,"club","동아리",clubs),
        p[i]===j?"이미 짝이에요.":"학생 "+(r+1)+"→"+(K[i].indexOf(j)+1)+"위, 동아리 "+(t+1)+"→"+(C[j].indexOf(i)+1)+"위. "+(yes?"둘 다 원해요!":"한쪽은 싫어요."),
        draw(p,i,j),"엇갈린 짝",count(p)+"쌍");
    };
    return lesson("matching","짝 맺기","학생 네 명과 동아리 네 곳의 희망 순서를 따라 한 자리씩 채워요.","안정 매칭 지연 수락 게일 섀플리 배정",
      {kid:0,club:1,round:0,side:0,lie:0,site:0},{advance:S=>S.round=(S.round+1)%frames.length},
      [["서로 원하는 짝",1],["한 바퀴씩 제안하기",2],["안정 확인",3],["제안하는 쪽의 이점",4]],[
      ["희망 순서","누구와 짝이 되고 싶나요?","가상의 학교에서 동아리마다 한 명씩 받아요. 학생도 동아리도 상대 넷을 같은 순위 없이 줄 세워요.",
       "학생이 가장 가고 싶은 곳도 그 학생을 첫째로 꼽을까요?",S=>{
        const j=+K[S.kid][0];
        return showView(choose(S,"kid","학생의 희망 순서",kids),order(K[S.kid],clubs)+" 순이에요. "+clubs[j]+"의 첫째는 "+kids[C[j][0]]+"예요.",
          draw(ids.map(i=>i===S.kid?j:-1),S.kid,j),"첫 희망",clubs[j]);
       }],
      ["바꾸고 싶어","서로 지금 짝보다 좋다면?","서로 지금 짝보다 상대를 더 원하는 <b>엇갈린 짝</b>을 찾아요.",
       "나리와 연극을 골라 보세요. 1순위가 제일 좋아요.",S=>selectPair(S,initial)],
      ["한 바퀴씩","받아도 확정은 미뤄요","자리 없는 학생은 아직 안 간 곳 중 첫째에 지원해요. 동아리는 기존 후보와 새 지원자 중 한 명만 남겨요.",
       "새 지원자가 더 마음에 들면 전에 남겨 둔 학생도 거절해요. 이걸 <b>지연 수락</b>이라고 해요.",S=>{
        const f=frames[S.round],free=kids.filter((_,i)=>f.pair[i]<0);
        return showView(act("advance",free.length?"한 바퀴 진행":"처음부터"),f.log+(S.round?(free.length?". 다음 지원은 "+free.join("·")+" 차례예요.":". 네 자리가 다 찼어요."):""),
          draw(f.pair),"진행",S.round+"바퀴",[["빈자리",free.length+"곳"]]);
       }],
      ["안정 확인","이제도 따로 만날까요?","최종 결과에서 서로 옮기고 싶은 짝을 찾아봐요.",
       "학생을 거절한 곳은 그 뒤로도 더 좋은 후보만 남겨요.",S=>selectPair(S,stable)],
      ["먼저 제안","누가 먼저 손을 내밀까요?","이번엔 동아리가 먼저 제안할 수도 있어요. 학생이 몇 번째 희망과 만났는지 더해 평균을 내요.",
       "두 결과 모두 안정적이에요. 안정적인 짝짓기 중 제안하는 쪽 각자에게 가장 좋은 짝을 줘요.",S=>{
        const p=S.side?other:stable;
        return showView(choose(S,"side","먼저 제안할 쪽",["학생","동아리"]),kids.map((n,i)=>n+" "+(K[i].indexOf(p[i])+1)+"순위").join(", ")+". 낮은 숫자가 좋아요.",
          draw(p,-1,-1,S.side),"학생 평균",mean(K.map((r,i)=>r.indexOf(p[i])+1))+"순위");
       }],
      ["솔직한 순위","희망 순서를 바꾸면 이득일까요?","학생이 제안해요. 라온의 진짜 순서는 연극, 사진, 요리, 과학이에요. 앞에 적을 곳만 바꿔 봐요.",
       "이 일대일 규칙에서 다른 사람의 순위표가 그대로면 제안자 혼자 거짓 순위를 써도 더 좋은 짝을 얻지 못해요.",S=>{
        const r=["0231","2031","1023"][S.lie],p=run(false,[K[0],K[1],r,K[3]]).at(-1).pair;
        return showView(choose(S,"lie","라온이 먼저 적을 곳",["연극","사진","과학"]),order(r,clubs)+" 순으로 내면 "+clubs[p[2]]+"에 배정돼요.",draw(p,2),"진짜 순위",(K[2].indexOf(p[2])+1)+"순위");
       }],
      ["배정 현장","누가 누구에게 지원할까요?","수련의와 병원, 학생과 학교도 서로의 순서나 우선순위를 따라 자리를 정할 수 있어요.",
       "실제 제도에는 여러 자리와 지역 우선권 같은 조건이 더 있어요. 학교마다 같은 규칙을 쓰지는 않아요.",S=>
        showView(choose(S,"site","배정할 곳",["병원","학교"]),S.site?"학생 희망과 학교의 우선순위를 맞춰요.":"수련의가 원하는 병원과 병원이 원하는 지원자를 맞춰요.",
          lineup([["crowd","app",S.site?"학생":"수련의","steel",{n:4}],["doc","list","희망표","white",{w:60,h:80}],["tower","site",S.site?"학교":"병원",S.site?"card":"white"]],true),"먼저 제안",S.site?"학생":"수련의")]
    ]);
  })();

  const BRAESS=(()=>{
    const names=["앞길","뒷길","지름길"];
    // 앞길과 지름길이 첫 구간을, 뒷길과 지름길이 끝 구간을 함께 써요.
    const times=([a,b,c])=>[(a+c)/100+45,45+(b+c)/100,(a+b+2*c)/100];
    const split=c=>[(4000-c)/2,(4000-c)/2,c];
    const total=q=>times(q).reduce((s,v,i)=>s+v*q[i],0);
    const network=(q,open,focus=-1,toll=0)=>{
      const [a,b,c]=q,coords=[[-165,165],[-165,-165],[165,165],[165,-165]];
      const B=coords.map(([u,v],i)=>i===0||i===3?
        part("tower","town"+i,u,v,{w:78,d:74,h:98,m:i?"white":"card"}):
        part("pad","fork"+i,u,v,{w:68,d:68,h:12,m:"navy"}));
      const L=[under(B[0],"출발"),under(B[3],"도착"),above(B[1],"앞길 "+num(a)+"대",{dy:-52}),under(B[2],"뒷길 "+num(b)+"대")],W=[];
      const paths=[[0,1,a+c,(a+c)/100,[0,2]],[1,3,a,45,[0]],[0,2,b,45,[1]],[2,3,b+c,(b+c)/100,[1,2]]];
      paths.forEach(([i,j,n,t,uses],k)=>{
        const on=uses.includes(focus);
        W.push(link(B[i],B[j],{tone:on?"acc thick":"road",flow:n?go2(1.9,"sun",Math.ceil(n/1000)):null}));
        L.push(between("time"+k,B[i],B[j],num1(t)+"분",{dy:k<2?-30:32,tone:on?"sun":"mute"}));
      });
      if(open){
        W.push({p:[[-140,-140,3],[140,140,3]],tone:focus===2?"acc thick":"road",flow:c?go2(2,"sun",Math.ceil(c/800)):null});
        L.push({id:"short",x:0,y:0,z:0,dy:0,text:toll?"요금 "+toll+"분 값":num(c)+"대 · 0분",tone:"sun"});
      }
      return {B,L,W};
    };
    const zero=split(0),full=split(4000);
    return lesson("braess","길을 냈는데 더 막혀요","4,000대가 한꺼번에 떠나요. 나에게 빠른 길과 마을에 좋은 길을 견줘요.","브라이스 역설 통행료 교통 균형",
      {front:2000,short:4000,route:2,loss:4000,open:1,toll:10,rule:0},{},
      [["교통량과 시간",0],["지름길의 역설",1],["혼자 바꿔 보기",2],["통행료 설계",5]],[
      ["두 길","어느 길로 나눠 갈까요?","차가 T대인 구간은 T÷100분 걸려요. 앞길은 이 구간 다음에 45분, 뒷길은 45분 다음에 이 구간을 지나가요.",
       "두 길에 2천 대씩 가면 20 + 45 = 65분이에요. 한쪽에 몰리면 다른 길이 빨라져요.",S=>{
        const q=[S.front,4000-S.front,0],[a,b]=times(q);
        return showView(slide(S,"front","앞길로 갈 차",0,4000,100,"대"),"앞길 "+a+"분, 뒷길 "+b+"분이에요. "+(a===b?"두 길이 같아요.":(a<b?"앞길":"뒷길")+" 쪽이 빨라요."),
          network(q,false),"평균 시간",num1(total(q)/4000)+"분");
       }],
      ["새 지름길","45분 구간을 둘 다 건너뛰면?","위 갈림길에서 아래로 0분짜리 일방통행 길을 내요. 지름길을 안 탄 차는 앞뒤로 반씩 나눠요.",
       "다 몰리면 40 + 0 + 40 = 80분이에요. 길을 더 내자 오히려 느려지는 <b>브라이스 역설</b>이에요.",S=>{
        const q=split(S.short),[a,,c]=times(q);
        return showView(slide(S,"short","지름길로 갈 차",0,4000,200,"대"),"지름길 경로는 "+c+"분, 기존 경로는 "+a+"분이에요. 지름길 차는 막히는 두 구간을 모두 써요.",
          network(q,true,2),"지름길 경로",c+"분");
       }],
      ["나만 바꾸기","다른 3,999대는 그대로예요","다들 지름길로 가고 있어요. 내 차만 앞길이나 뒷길로 빠져 보세요.",
       "혼자 바꿔서 시간을 줄일 수 없는 상태가 균형이에요. 여기서는 느려도 그대로 머물러요.",S=>{
        const q=[0,0,3999]; q[S.route]++;
        const v=times(q)[S.route];
        return showView(choose(S,"route","내 경로",names),S.route===2?"둘 다 40분씩 걸려요.":"40분 구간 하나는 그대로 타고 나머지는 45분이라 "+(v-times(full)[2])+"분 더 걸려요.",
          network(q,true,S.route),"내 시간",v+"분");
       }],
      ["잃는 시간","4천 대의 시간을 더해 봐요","지름길을 막았을 때와 견줘요. 남은 차는 앞뒤로 반씩 보내고, 각 길의 시간에 차 수를 곱해 더해요.",
       "내 차가 조금 빨라져도 함께 쓰는 구간의 다른 차들은 조금씩 늦어질 수 있어요.",S=>{
        const q=split(S.loss),delta=total(q)-total(zero);
        return showView(slide(S,"loss","지름길 이용",0,4000,500,"대"),"기준은 65분 × 4,000대예요. "+(delta?num(Math.abs(delta))+"분만큼 "+(delta>0?"더 써요.":"아껴요."):"합계가 같아요."),
          network(q,true),"합계",num(total(q))+"분",[["한 대 평균",num1(total(q)/4000)+"분"]]);
       }],
      ["길 닫기","입구에 울타리를 세워요","길을 열거나 닫은 뒤 각자 빠른 길로 옮겨 더는 바꿀 이유가 없을 때를 견줘요.",
       "막히는 길을 다루는 도시 앱(city)에서는 차들이 줄을 이루는 모습도 볼 수 있어요.",S=>{
        const q=S.open?full:zero,v=total(q)/4000;
        return showView(choose(S,"open","지름길",["닫기","열기"]),S.open?"누구나 지름길로 몰려 두 구간이 다 막혀요.":"앞뒤로 갈라져 한 대당 "+(total(full)/4000-v)+"분씩 아껴요.",
          network(q,S.open),"균형 시간",v+"분");
       }],
      ["통행료","지름길에 요금을 매기면?","요금을 시간으로 바꿔 더해요. 지름길에 한 대가 더 올 때마다 기존 길과의 시간 차는 평균 0.005분씩 줄어요.",
       "지름길 차가 0대일 때 차이는 65 − 40 = 25분이에요. 요금이 그 차이를 메우면 지름길을 탈 이유가 사라져요.",S=>{
        const c=Math.max(0,Math.min(4000,(25-S.toll)*200)),q=split(c),[a,,b]=times(q);
        return showView(slide(S,"toll","요금의 시간 값",0,30,5,"분"),"기존 길 "+a+"분, 지름길 "+b+" + "+S.toll+" = "+(b+S.toll)+"분 값이에요.",
          network(q,true,-1,S.toll),"지름길",num(c)+"대",[["평균 운전",num1(total(q)/4000)+"분"]]);
       }],
      ["규칙 설계","조금만 쓰게 하면 더 빠를까요?","지름길 차 수를 두 대씩 늘려 총 운전 시간이 가장 짧은 배분을 찾아요. 나머지는 반반 나눠요.",
       "이처럼 원하는 결과가 나오게 선택의 규칙을 짜는 일을 <b>메커니즘 설계</b>라고 해요.",S=>{
        const best=seq(2001,i=>split(i*2)).reduce((a,b)=>total(a)<=total(b)?a:b),q=[full,zero,best][S.rule];
        return showView(choose(S,"rule","지름길 이용 규칙",["자유","폐쇄","총시간 최소"]),"지름길 "+num(q[2])+"대, 앞뒤 "+num(q[0])+"대씩이에요. 자유 이용과의 차이는 총 "+num(total(full)-total(q))+"분이에요.",
          network(q,S.rule!==1),"총 운전 시간",num(total(q))+"분");
       }]
    ]);
  })();
  return [SIGNALING,AUCTION,VOTING,MATCHING,BRAESS];
})();














































































































































































































































