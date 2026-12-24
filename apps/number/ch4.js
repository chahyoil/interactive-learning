"use strict";
// 각 칸의 횃대와 비둘기
SIZE.number4Nest=[108,70,64];
ART.number4Nest=(w,d,h,o)=>{
 let s=cube(0,0,0,w,d,10,MAT.card)+cube(0,0,10,w,6,48,MAT.card)+onT(4,9,w-8,d-13,10,MAT.white[1]);
 for(let i=0;i<o.birds;i++){
   const [u,v]=P(w/2+(i-(o.birds-1)/2)*32,d*.58,29);
   s+='<g transform="translate('+u+' '+v+')"><path d="M-6 10v9h-6M4 10v9h-5" stroke="#cd812d" fill="none"/><path d="M-14 0L-24 -9L-18 6L-8 8Z" fill="#445272"/><ellipse rx="16" ry="12" fill="'+(i?"#ffc85a":"#a6bdd9")+'"/><path d="M-15 2Q-6 -11 5 1Q3 11 -15 2" fill="#526587"/><circle cx="10" cy="-12" r="10" fill="#416579"/><path d="M19 -14l8 4 -9 2Z" fill="#ffae33"/><circle cx="13" cy="-14" r="2" fill="white"/></g>';
 }
 return s;
};
SIZE.number4Rabbit=[76,50,61];
ART.number4Rabbit=(w,d,h,o)=>[18,55].map(x=>{
 const [u,v]=P(x,d/2,3);
 return '<g transform="translate('+u+' '+v+') scale('+(o.baby ? .68 : 1)+')" fill="'+(o.baby?"#ffd475":"#f9fcff")+'"><ellipse cy="-14" rx="17" ry="14"/><ellipse cx="-6" cy="-43" rx="4" ry="14"/><ellipse cx="6" cy="-43" rx="4" ry="14"/><circle cy="-26" r="13"/><path d="M-6 -50v10M6 -50v10" style="stroke:#efadad;stroke-width:3"/><g fill="#253859"><circle cx="-5" cy="-27" r="1.6"/><circle cx="5" cy="-27" r="1.6"/></g><path d="M-2 -22h4l-2 2Z" fill="#db8282"/></g>';
}).join("");
const [COUNT_,PIGEON,HASHM,INDUCT,FIBO]=(()=>{
 const sum=a=>a.reduce((x,y)=>x+y,0), list=n=>seq(n,i=>i+1), colors=["acc","sun","teal","violet","green","card","navy","bad"];
 const slider=(name,a,b)=>v=>range(name,"choice",v,a,b,1,v,a,b);
 const choose=(name,...opts)=>v=>picks(name,"choice",opts,v);
 // 한 계산에서 풀이와 계기판, 그림을 함께 만들어요.
 const result=(label,value,note,scene,extra=[])=>({hud:[...extra,[label,value,1]],note,scene});
 function step(n,h,b,start,input,calc,r){
   const get=S=>calc(S.choice);
   return {n,h,b:"<p>"+b+"</p>",k:"직접 해보기",start,r,legend:SIM,
     c:S=>ctl(input(S.choice))+"<p>"+get(S).note+"</p>",scene:S=>get(S).scene,hud:S=>get(S).hud};
 }
 const lesson=(id,title,sub,key,steps)=>({id,title,sub,key,legend:SIM,steps,
   init:()=>({step:0,choice:steps[0].start}),enter:S=>{S.choice=steps[S.step].start;},
   acts:{},goals:[0,2,4,6].map(i=>[steps[i].h,i]),hud:S=>steps[S.step].hud(S)});
 const cards=(a,mark=a.length-1)=>({B:row(a.map((v,i)=>({t:String(v),tone:i===mark?"sun":"acc"})))});
 const barsOf=(a,focus=a.length-1)=>({B:chart(a,{unit:160/Math.max(...a,1),sp:Math.min(84,520/a.length),w:Math.min(62,430/a.length),tone:i=>i===focus?"sun":"acc"})});
 const lineUp=(a,kind="pack")=>({B:a.map((m,i)=>part(kind,"unit"+i,(i-(a.length-1)/2)*68,0,{m}))});
 const stations=(names,types)=>{
   const B=types.map((t,i)=>part(t,"stage"+i,190*(i-1),0,{m:i===1?"sun":"acc"}));
   return {B,L:B.map((b,i)=>i===1?above(b,names[i]):under(b,names[i])),W:B.slice(1).map((b,i)=>link(B[i],b,{flow:go2()}))};
 };
 const weighted=a=>a.map((d,i)=>d*(i%2?3:1));
 function barcode(a,mark){
   return {B:a.map((d,i)=>({id:"digit"+i,x:(i%7-3.5)*68,y:Math.floor(i/7)*154-138,z:0,w:60,d:72,h:46,
     top:String(d),face:String(weighted(a)[i]),ts:26,fs:20,tone:i===12?"sun":mark.includes(i)?"acc":""}))};
 }
 // 기존 레슨은 enter에서 pos만 바꿔요. 두 새 단계는 별도로 값을 보관해요.
 const extend=(key,t)=>{const wrap=f=>S=>f({choice:S[key]});return {...t,c:S=>t.c({choice:S[key]}).replaceAll('"choice"','"'+key+'"'),hud:wrap(t.hud),scene:wrap(t.scene)};};
 const base=[0,0,0,0,0,0,2,7,6,8,1,3],digit=a=>(10-sum(weighted(a))%10)%10;
 more(KEEP["checksum"],{init:{swap:0,last:3},goals:[["자리 바꿈 검사",0],["검사 숫자 만들기",1]],steps:[
  extend("swap",step("자리 바꿈","순서가 달라도 통과할까요?","새 바코드의 파란 두 칸을 바꿔 봐요. 이웃한 숫자의 차가 5면 곱한 값의 합이 10만큼 달라져요.",0,choose("바꿀 숫자","그대로","2 ↔ 7","7 ↔ 6"),v=>{
    const a=[...base,digit(base)],i=v===2?7:6;
    if(v)[a[i],a[i+1]]=[a[i+1],a[i]];
    const t=sum(weighted(a));
    return result("판정",t%10?"오류":"통과","전체 합은 "+t+"이에요. "+["끝자리를 그대로 두고 순서만 바꿔 보세요.","10의 배수라 바뀐 걸 놓쳐요.","10의 배수가 아니라 오류를 잡아요."][v],barcode(a,[i,i+1]),[["나머지",t%10]]);
  })),
  extend("last",step("직접 만들기","끝에 얼마를 붙일까요?","앞의 열두 자리 중 마지막 숫자를 골라요. 곱해서 더한 합이 이미 10의 배수라면 검사 숫자는 0이에요.",3,slider("열두 번째 숫자",0,9),v=>{
    const a=[...base];a[11]=v;
    const d=digit(a),t=sum(weighted(a));
    return result("검사 숫자",d,t+" + "+d+" = "+(t+d)+"이므로 끝이 0이에요.",barcode([...a,d],[11]),[["앞자리 합",t]]);
  }))
 ]});
 const fact=n=>list(n).reduce((a,b)=>a*b,1);
 const counting=lesson("counting","경우의 수","갈림길을 따라가며 빠짐없이 한 번씩 세어요.","곱셈 순열 팩토리얼 조합 확률",[
  step("갈림길","빵마다 잼을 골라요","빵 세 종류에서 하나를 골라요. 어느 빵이든 같은 수의 잼을 고를 수 있으면 두 가짓수를 곱해요. 이게 <b>곱셈의 원칙</b>이에요.",2,slider("잼 종류",1,3),n=>{
    const B=[],W=[];
    for(let i=0;i<3;i++){
      const a=part("pack","bread"+i,-130,(i-1)*165,{m:"card",text:String(i+1)});
      B.push(a);
      seq(n,j=>{const b=part("pack","jam"+i+j,130,a.y+18+(j-(n-1)/2)*50,{m:colors[j]});B.push(b);W.push(link(a,b,{turn:"m"}));});
    }
    return result("메뉴",3*n+"가지","빵마다 "+n+"갈래라서 3 × "+n+" = "+3*n+"가지예요.",{B,W});
  }),
  step("줄 세우기","앞에 선 친구는 빼요","친구들이 한 줄로 서요. 앞자리부터 한 명씩 고르면 후보가 한 명씩 줄어요. n부터 1까지 곱한 값을 <b>팩토리얼</b> n!로 써요.",4,slider("친구 수",2,8),n=>result("순서",num(fact(n)),list(n).reverse().join(" × ")+" = "+num(fact(n))+"가지예요.",lineUp(colors.slice(0,n),"person"))),
  step("짝 고르기","둘의 자리를 바꿔도 한 팀","역할이 같은 대표 두 명을 골라요. 순서를 따지지 않고 뽑는 걸 <b>조합</b>이라고 해요. 상자 하나가 한 팀이에요.",5,slider("학생 수",2,8),n=>{
    const B=[];for(let i=0;i<n;i++)for(let j=0;j<i;j++)B.push(part("pack","pair"+i+j,(i-n/2)*52,(j-n/2)*50,{m:colors[j],text:(j+1)+"·"+(i+1)}));
    return result("팀",B.length,n+" × "+(n-1)+"을 2로 나누면 "+B.length+"팀이에요.",{B});
  }),
  step("겹친 사람","두 명단을 합쳐 봐요","미술반 5명과 연극반 4명이 전시를 열어요. 두 반에 다 있는 노란 친구는 두 번 셌으니 한 번 빼요.",2,slider("두 반 모두",0,4),n=>result("참가자",9-n+"명","5 + 4 − "+n+" = "+(9-n)+"명이에요.",lineUp([...Array(5-n).fill("acc"),...Array(n).fill("sun"),...Array(4-n).fill("teal")],"person"))),
  step("자릿수","한 자리마다 열 갈래예요","숫자 비밀번호에 0부터 9까지 써요. 맨 앞의 0과 같은 숫자의 반복도 허용해요.",4,slider("자릿수",2,8),n=>result("경우의 수",num(10**n),"10을 "+n+"번 곱하면 "+num(10**n)+"가지예요.",cards(list(n).map(()=>"0~9")))),
  step("커지는 속도","두 배씩 자라면 얼마나 클까요?","등마다 켜기와 끄기 중 하나를 골라요. 막대는 등이 하나씩 늘 때마다 생기는 전체 무늬 수예요.",6,slider("등 개수",2,10),n=>result("무늬",2**n+"가지","마지막 등 하나로 "+2**(n-1)+"가지가 "+2**n+"가지로 늘어요.",barsOf(list(n).map(i=>2**i)))),
  step("당첨 뽑기","세어 본 값을 확률로 바꿔요","열 장 중 한 장을 뽑아요. 각 표가 뽑힐 가능성이 같을 때 당첨 표 수를 전체 표 수로 나누면 <b>확률</b>이 돼요.",3,slider("당첨 표",1,9),n=>result("당첨 확률",n*10+"%",n+" ÷ 10 = "+n/10+"이에요.",lineUp(seq(10,i=>i<n?"sun":"steel"),"mail")),"뽑힐 가능성이 서로 다를 때는 표 수만 세면 안 돼요. 확률 앱에서 더 살펴봐요.")
 ]);

 const bins=(a,k)=>{
   const counts=seq(k,i=>a.filter(v=>v%k===i).length),max=Math.max(...counts,2);
   const B=counts.map((n,i)=>part("bucket","bin"+i,(i-(k-1)/2)*112,0,{n,max}));
   return {B,L:B.map((b,i)=>under(b,i+"번"))};
 };
 const pigeon=lesson("pigeon","비둘기집 원리","어느 칸인지 몰라도 함께 들어갈 수밖에 없는 까닭을 찾아요.","비둘기집 생일 양말 부분 수열 압축",[
  step("아홉 칸","마지막 한 마리는 어디로 갈까요?","아홉 칸에 한 마리씩 앉았어요. 열 번째가 어디로 가든 한 칸은 둘이 써요. 이게 <b>비둘기집 원리</b>예요.",4,slider("열 번째가 앉을 칸",1,9),n=>result("함께 쓰는 칸",n+"번","빈칸이 없어서 "+n+"번 칸에 두 마리가 모였어요.",{B:seq(9,i=>part("number4Nest","nest"+i,(i%3-1)*158,(Math.floor(i/3)-1)*150,{birds:1+Number(i+1===n)}))})),
  step("고르게 담기","가장 붐빈 칸을 줄여 봐요","네 칸을 돌며 한 마리씩 앉혀요. 고르게 나눠도 가장 많은 칸에는 전체를 4로 나눠 <b>올림</b>한 만큼 있어요.",9,slider("비둘기 수",4,16),n=>{
    const m=Math.ceil(n/4);
    return result("가장 붐빈 칸",m+"마리","칸마다 "+(m-1)+"마리까지만 받으면 "+(n-4*(m-1))+"마리가 남아요.",{B:seq(4,i=>part("number4Nest","nest"+i,(i-1.5)*172,0,{w:146,birds:Math.ceil((n-i)/4)}))});
  }),
  step("생일","달력에 한 사람씩 놓아요","태어난 해는 빼고 월과 일만 봐요. 날짜마다 한 사람씩 세워도 한 사람이 남으려면 몇 명이 필요할까요?",1,choose("가능한 생일","2월 29일 제외","포함"),v=>{
    const d=365+v;
    return result("꼭 겹치는 최소 인원",d+1+"명",d+"명은 전부 다를 수도 있어요. 한 명 더 있으면 꼭 겹쳐요.",stations([d+1+"명",d+"일","한 명 초과"],["person","clock","person"]));
  }),
  step("칸 번호","쪽지가 칸보다 많아져요","쪽지 번호를 짧은 칸 번호로 바꿔요. 서로 다른 두 쪽지가 같은 칸으로 가면 <b>충돌</b>이라고 해요.",6,slider("1번부터 넣을 쪽지 수",3,9),n=>result("쓴 칸",Math.min(n,5),"5로 나눈 나머지로 넣으면 "+(n>5?"1번과 6번이 만나요.":"아직 한 칸에 한 장씩이에요."),bins(list(n),5))),
  step("양말","불을 끄고 양말을 꺼내요","색마다 양말이 두 짝 이상 있어요. 제일 오래 걸리는 경우를 생각해요. 처음에는 전부 다른 색을 꺼내요.",3,slider("색 종류",2,6),n=>result("같은 색 보장",n+1+"짝",n+"짝이 다 달라도 다음 한 짝은 앞의 색 중 하나예요.",{B:seq(n+1,i=>{
    const x=(i-n/2)*82;
    return prism("sock"+i,[[x,80],[x+30,80],[x+30,25],[x+54,21],[x+54,0],[x,0]],{t:15,tone:["acc","sun","bad","dark","","ghost"][i%n]});
  })})),
  step("같은 합","서로 다른 묶음이 같은 합을 내요","1, 2, 3, 4에서 각 수를 넣거나 빼면 빈 묶음까지 16가지예요. 합은 0부터 10까지 11칸이라 꼭 겹쳐요.",0,choose("같은 합 찾기","3","4","5","6","7"),v=>{
    const a=seq(16,m=>list(4).filter(i=>m&(1<<(i-1)))).filter(t=>sum(t)===v+3);
    return result("공통 합",v+3,a.map(t=>t.join(" + ")).join(" = ")+"이에요.",cards(a.map(t=>t.join("+"))));
  }),
  step("압축","전부 짧게 줄일 수 있을까요?","0과 1로 쓴 n자리 글을 원래대로 되살리려면 서로 다른 글은 다른 칸을 써야 해요. 빈 글도 한 칸으로 세요.",3,slider("원래 길이",2,8),n=>{
    const k=2**n;
    return result("짧은 글",k-1+"개","더 짧은 글은 "+seq(n,i=>2**i).join(" + ")+" = "+(k-1)+"개라 한 칸 모자라요.",barsOf([k,k-1]),[["원본",k+"개"]]);
  },"자주 나오는 글을 짧게 만들면 다른 글이 길어져도 전체 길이는 줄 수 있어요.")
 ]);
 const names=["봄","별","봄별","별봄"],codes=v=>[...names[v]].map(c=>c.codePointAt(0));
 const namePick=choose("이름",...names);
 const hashm=lesson("hashm","나머지로 칸에 담기","이름표를 읽어 물건을 찾을 칸을 정해 봐요.","해시 충돌 나머지 소수 지문",[
  step("이름표","글자에도 번호가 있어요","사전에서 낱말을 찾듯 글자의 <b>유니코드</b> 번호를 찾아요. 우선 글자 번호를 더해 이름을 수 하나로 바꿔 봐요.",2,namePick,v=>{
    const a=codes(v);return result("번호 합",sum(a),a.join(" + ")+" = "+sum(a)+"이에요. 순서를 바꿔도 합은 같아요.",stations([names[v],"더하기",String(sum(a))],["doc","chip","pack"]));
  }),
  step("주소 정하기","0번 칸부터 세어요","번호를 칸 수로 나눈 나머지는 0부터 칸 수보다 하나 작은 값까지예요. 이렇게 입력을 정해진 범위의 값으로 바꾸는 규칙이 <b>해시 함수</b>예요.",7,slider("칸 수",3,8),k=>result("23의 주소",23%k+"번","23 = "+k+" × "+Math.floor(23/k)+" + "+23%k+"이에요.",bins([23],k))),
  step("충돌 만들기","8번과 만나는 수를 찾아요","먼저 8번 물건을 5칸 중 한 곳에 넣었어요. 다른 번호를 넣어 같은 통에 두 개가 쌓이게 해 보세요.",12,slider("두 번째 번호",9,18),n=>result("두 번째 주소",n%5+"번",(n-8)%5?"차가 5의 배수가 아니라 다른 칸이에요.":"차가 "+(n-8)+"이라 둘 다 3번 칸에 들어가요.",bins([8,n],5))),
  step("칸 수 비교","여섯 칸씩 뛰면 어디에 닿을까요?","6부터 42까지 6의 배수 일곱 개를 넣어요. 걸음과 칸 수가 서로소면 한 바퀴 동안 모든 칸을 거쳐요.",0,choose("통 개수","6칸","7칸","8칸"),v=>{
    const k=6+v,a=list(7).map(i=>i*6);
    return result("쓴 칸",new Set(a.map(x=>x%k)).size+"개","칸 번호는 "+a.map(x=>x%k).join(", ")+"예요.",bins(a,k));
  },"소수인 7은 걸음이 7의 배수일 때만 공약수가 생겨요. 소수여도 입력에 따라 몰릴 수 있어요."),
  step("짧은 지문","이름을 두 자리로 줄여요","글자 번호의 합에서 끝 두 자리만 남겨 <b>지문</b>으로 써요. 봄별과 별봄을 번갈아 골라 보세요.",2,namePick,v=>{
    const a=sum(codes(v)),d=String(a%100).padStart(2,"0");
    return result("지문",d,a+"의 값을 100으로 나눈 나머지를 두 자리로 쓰면 "+d+"예요.",cards([names[v],a,d]));
  },"실제 암호용 해시는 훨씬 복잡하게 값을 섞어요. 안전한 사용법은 보안 앱에서 다뤄요."),
  step("순서 넣기","앞 글자에 무게를 줘요","앞 글자 번호에 3을 곱하고 뒤 글자 번호를 더해요. 끝 두 자리에 순서가 어떻게 반영되는지 비교해요.",0,choose("순서","봄별","별봄"),v=>{
    const [a,b]=codes(2+v),d=String((3*a+b)%100).padStart(2,"0");
    return result("지문",d,a+" × 3 + "+b+" = "+(3*a+b)+"예요.",cards([names[v+2][0]+"×3",names[v+2][1],d]));
  }),
  step("다시 찾기","같은 칸 안에서 원본을 봐요","합의 끝 두 자리로 정한 칸에 봄별과 별봄 순으로 기록을 넣었어요. 칸을 찾은 뒤 이름을 앞에서부터 대조해요.",1,choose("찾을 이름","봄별","별봄"),v=>result("대조 횟수",v+1+"번",(v?"첫 기록은 달라요. ":"")+names[v+2]+" 기록을 찾았어요.",{B:row(["봄별","별봄"].map((t,i)=>({t,tone:i===v?"sun":"acc"})))}))
 ]);

 function dominoes(n,gap=false){
   return {B:seq(7,i=>{
     const x=(i-3)*64+(gap&&i>=4?72:0),a=i<n?1.18:0;
     return rod("dom"+i,[x,9],[x+94*Math.sin(a),9+94*Math.cos(a)],{width:16,t:48,y:-24,tone:i<n?"sun":"acc"});
   })};
 }
 const tiles=(n,square)=>({B:seq(n,i=>seq(square?n:i+1,j=>part("bar","tile"+i+"_"+j,(i-n/2)*40,(j-n/2)*40,{w:38,d:38,h:15,m:Math.max(i,j)===n-1?"sun":"acc"}))).flat()});
 const induct=lesson("induct","도미노로 증명하기","첫 장부터 다음 장까지 이어지는 규칙을 찾아요.","수학적 귀납법 홀수 점화식 재귀",[
  step("도미노","한 장이 다음 장을 밀어요","도미노 일곱 장을 가까이 세웠어요. 첫 장을 밀고 한 장씩 넘겨 보세요. 노란 장은 이미 넘어간 장이에요.",0,slider("넘어진 장수",0,7),n=>result("남은 장",7-n,n===7?"끝까지 이어졌어요.":n?"다음은 "+(n+1)+"번째 장 차례예요.":"첫 장을 밀어야 시작돼요.",dominoes(n))),
  step("두 조건","시작과 연결을 따로 살펴요","첫 경우가 참이고, 아무 k번째가 참이면 다음도 참임을 보여요. 이 두 조건으로 1부터 쭉 증명하는 방법이 <b>수학적 귀납법</b>이에요.",1,choose("배치와 출발","안 밀기","틈 두기","붙여 밀기"),v=>{
    const n=[0,4,7][v];return result("넘어진 장",n,["연결돼도 시작하지 않았어요.","넷째가 다섯째에 닿지 않아요.","출발과 연결이 모두 갖춰졌어요."][v],dominoes(n,v===1));
  }),
  step("계단 합","계단에 한 줄을 더 놓아요","1부터 n까지 더한 값은 n(n+1)÷2예요. 두 계단을 맞추면 n×(n+1) 직사각형이 돼요. 첫 줄은 1로 맞아요.",4,slider("줄 수 n",2,9),n=>result("타일 수",n*(n+1)/2,"앞줄까지 "+(n-1)*n/2+"개에 "+n+"개를 더해요. (n−1)n÷2 + n = n(n+1)÷2예요.",tiles(n,false))),
  step("홀수 더하기","ㄱ자로 둘러 정사각형을 키워요","1부터 홀수를 차례로 더해요. 한 칸에서 시작해 한 변이 n인 정사각형을 만들 때 두 변과 모서리로 2n−1칸이 늘어요.",5,slider("한 변 n",2,9),n=>result("넓이",n*n,(n-1)+"² + "+(2*n-1)+" = "+n+"²이에요. 노란 테두리가 새 홀수예요.",tiles(n,true))),
  step("빈틈 찾기","두 칸씩 건너뛰어도 될까요?","1에서 시작해 k가 참이면 k+2도 참임을 보였어요. 이것만으로 1 이상의 모든 자연수에서 참이라고 할 수 있을까요?",0,choose("출발점","1만","1과 2"),v=>result("닿은 수",v?8:4,v?"2에서도 시작하면 짝수까지 이어져요.":"홀수만 닿아요. 짝수는 확인하지 못했어요.",{B:row(list(8).map(i=>({t:String(i),tone:i%2||v?"sun":"ghost"})))})),
  step("앞에서 잇기","날마다 세 쪽씩 늘려요","첫날 2쪽, 다음 날부터 전날보다 3쪽씩 더 읽어요. 앞의 값으로 다음 값을 정하는 식이 <b>점화식</b>이에요.",5,slider("며칠째",1,8),n=>result("그날 읽을 양",3*n-1+"쪽","2 + 3 × "+(n-1)+" = "+(3*n-1)+"이에요. 하루 뒤에는 식의 값도 3만큼 늘어요.",barsOf(list(n).map(i=>3*i-1)))),
  step("거꾸로 묻기","작은 문제로 돌아가요","합을 구할 때 자기보다 한 칸 작은 합을 다시 부르는 게 <b>재귀</b>예요. 1에서 멈춰야 답을 들고 돌아올 수 있어요.",4,slider("구할 합의 끝",1,7),n=>result("합",n*(n+1)/2,n===1?"1은 그대로 돌려줘요.":n+" + (1부터 "+(n-1)+"까지의 합) = "+n*(n+1)/2+"이에요.",cards(list(n).reverse())))
 ]);
 const f=[0,1];for(let i=2;i<=70;i++)f.push(f[i-1]+f[i-2]);
 const gcd=(a,b)=>b?gcd(b,a%b):a;
 const phi=(1+Math.sqrt(5))/2;
 function spiral(n){
   // 오른쪽, 위, 왼쪽, 아래 순으로 정사각형을 붙여요.
   let l=0,r=1,t=0,b=1;
   const squares=[[0,0,1]];
   for(let i=2;i<=n;i++){
     const k=f[i];
     switch((i-2)%4){
       case 0:squares.push([r,t,k]);r+=k;break;
       case 1:t-=k;squares.push([l,t,k]);break;
       case 2:l-=k;squares.push([l,t,k]);break;
       case 3:squares.push([l,b,k]);b+=k;break;
     }
   }
   const u=420/Math.max(r-l,b-t),W=[];
   const B=squares.map(([x,y,k],i)=>{
     const w=k*u,X=(x-(r+l)/2)*u,Y=(y-(b+t)/2)*u;
     const [cx,cy]=[[1,0],[0,0],[0,1],[1,1]][i%4];
     W.push({over:1,tone:"solid thick",p:seq(25,j=>{
       const a=Math.PI-(i+j/24)*Math.PI/2;
       return [X+w*(cx+Math.cos(a)),Y+w*(cy+Math.sin(a)),13];
     })});
     return part("bar","sq"+i,X+w/2,Y+w/2,{w,d:w,h:12,m:i===n-1?"sun":i%2?"teal":"white"});
   });return {B,W};
 }
 function leaves(n){
   const B=seq(n,i=>{
     const a=i*2*Math.PI/(phi*phi),r=38*Math.sqrt(i+1);
     return prism("leaf"+i,[[27,0],[2,13],[-27,0],[2,-13]].map(([x,y])=>[(r+x)*Math.cos(a)-y*Math.sin(a),(r+x)*Math.sin(a)+y*Math.cos(a)]),{axis:"z",t:6,tone:i===n-1?"sun":"acc"});
   });return {B};
 }
 // F(2k)와 F(2k+1)을 한 쌍으로 구해요.
 function fast(n){
   if(!n)return [0,1,0];
   const [a,b,c]=fast(Math.floor(n/2)),x=a*(2*b-a),y=a*a+b*b;
   return n%2?[y,x+y,c+1]:[x,y,c+1];
 }
 const fibo=lesson("fibo","피보나치와 황금비","두 수를 더하는 토끼 이야기에서 나선까지 따라가요.","피보나치 수열 황금비 나선 최대공약수",[
  step("토끼 한 쌍","어른 토끼만 새끼를 낳아요","첫 달 새끼 한 쌍이 다음 달 어른이 돼요. 어른은 다음 달부터 매달 한 쌍씩 낳고 토끼는 죽지 않는다고 해요.",5,slider("몇 달째",3,8),n=>result("전체",f[n]+"쌍","지난달 "+f[n-1]+"쌍에 그중 어른이 낳은 "+f[n-2]+"쌍을 더해요.",{B:seq(f[n],i=>part("number4Rabbit","rabbit"+i,(i%5-2)*103,(Math.floor(i/5)-2)*91,{baby:i>=f[n-1]}))}),"토끼 두 마리가 한 쌍이에요. 실제 번식 속도를 나타내는 모형은 아니에요."),
  step("두 수 잇기","앞의 두 수를 더해 보세요","1, 1에서 시작해 바로 앞의 두 수를 더한 값을 뒤에 놓아요. 이렇게 만든 수의 줄을 <b>피보나치 수열</b>이라고 해요.",3,slider("몇 번째까지",3,10),n=>result("새 항",f[n],f[n-2]+" + "+f[n-1]+" = "+f[n]+"이에요.",cards(f.slice(1,n+1)))),
  step("이웃 비","큰 수를 바로 앞 수로 나눠요","이웃한 두 항의 비는 <b>황금비</b> (1+√5)÷2에 가까워져요. 다음 비는 1에 지금 비의 역수를 더한 값이에요.",6,slider("뒤 항 번호",3,16),n=>result("비", (f[n]/f[n-1]).toFixed(5),f[n]+" ÷ "+f[n-1]+"은 황금비 약 1.61803보다 "+(f[n]/f[n-1]>phi?"커요.":"작아요."),barsOf([f[n-1],f[n]]))),
  step("나선 타일","긴 변에 정사각형을 붙여요","한 변이 1인 두 장에서 출발해 긴 변만큼 붙여요. 각 타일에 사분원을 그리면 나선처럼 이어져요.",5,slider("타일 수",2,8),n=>result("직사각형",f[n]+" × "+f[n+1],"다음 타일의 한 변은 "+f[n+1]+"이에요.",spiral(n)),"사분원을 이은 모양은 정확한 황금나선과는 조금 달라요."),
  step("잎의 방향","한 바퀴를 황금비로 나눠요","줄기를 위에서 본다고 생각해요. 한 바퀴를 황금비로 나눈 두 각 중 작은 쪽인 <b>황금각</b>만큼 돌며 잎을 놓아요.",13,slider("잎 수",3,24),n=>result("돌린 각도","약 "+(360/phi**2).toFixed(1)+"°","잎마다 360° ÷ (황금비)²만큼 돌아요. 노란 잎이 마지막이에요.",leaves(n)),"일부 식물에서 이 각도에 가까운 배열을 볼 수 있어요. 잎이 마주나는 식물도 있어요."),
  step("공통 약수","항 번호에도 규칙이 있어요","두 항의 최대공약수는 두 번호의 최대공약수를 번호로 삼은 항과 같아요. F₁과 F₂는 둘 다 1이에요.",9,slider("6번째와 비교할 번호",7,15),n=>{
    const d=gcd(6,n);return result("두 항의 최대공약수",gcd(8,f[n]),"6과 "+n+"의 최대공약수는 "+d+"예요. "+d+"번째 항은 "+f[d]+"이에요.",cards([8,f[n],f[d]]));
  }),
  step("번호 반으로","먼 항까지 건너뛰어요","최근 두 항을 더해 가는 대신 번호를 반씩 줄여요. a=Fₖ, b=Fₖ₊₁이면 F₂ₖ=a(2b−a), F₂ₖ₊₁=a²+b²이에요.",20,slider("목표 번호",10,70),n=>{
    const [v,,c]=fast(n),a=[];for(let k=n;k;k=Math.floor(k/2))a.push(k);
    return result("구한 항",num(v),"번호를 0까지 줄인 뒤 "+c+"번에 걸쳐 두 항씩 계산해요. 한 칸씩 가면 덧셈이 "+(n-2)+"번 필요해요.",cards([...a,0]));
  })
 ]);
 return [counting,pigeon,hashm,induct,fibo];
})();

