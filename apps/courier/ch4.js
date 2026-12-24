"use strict";
SIZE.courier4Bird=[112,66,91];
ART.courier4Bird=(w,d,h,o)=>{
  const [a,b]=P(w/2,d/2,h/2);
  return `<g transform="translate(${a} ${b}) scale(${o.left?-1:1} 1)" stroke="#24304a" stroke-width="2" stroke-linejoin="round">
  <path fill="#7587a6" d="M-10 3Q-14-25 14-43L12-31L21-34L7 9Z"/>
  <path fill="#eed3a0" d="M-18 15L-33 25L-29 31L-12 19Z"/>
  <path fill="#dce5f1" d="M-54 1L-29 4Q-6-6 13-5Q16-30 33-24Q45-19 40-7L34 8Q25 37-23 16L-51 19Z"/>
  <path fill="#398580" d="M13-6Q25 2 38-3L34 7Q18 14 9 4Z"/>
  <path fill="#ffbc42" d="M40-16L53-9L40-8Z"/><circle cx="32" cy="-16" r="3" fill="#24304a"/>
  <path fill="#91a6c5" d="M11 6Q-3 23-31-4L-52-36L-36-29L-38-37Q4-25 11 6Z"/>
  <path fill="none" d="M-25-3L-12-21M-18 3L-5-15"/></g>`;
};
SIZE.courier4Tower=[112,80,180];
ART.courier4Tower=(w,d,h,o)=>{
  const [a,b]=P(56,40,139), ink=o.idle?"#95a1b4":"#24304a";
  const arm=(side,k)=>`<g transform="translate(${side*33} 0) rotate(${side*[-65,0,65][k]})"><path d="M0 0H${side*27}" stroke="${ink}" stroke-width="9"/><circle r="4" fill="#ffc04a"/><circle cx="${side*26}" r="4" fill="${o.idle?ink:"#e96142"}"/></g>`;
  return cube(18,6,0,76,68,9,MAT.steel)+cube(25,13,9,62,54,56,MAT.card)+onF(46,9,19,36,67,"#654638")+onF(30,40,11,15,67,ink)+cube(17,6,65,78,68,8,MAT.navy)+(o.loft?onF(31,20,8,9,67,"#24304a"):cube(51,35,73,10,10,67,MAT.navy)+
    `<g transform="translate(${a} ${b})"><path d="M-34 0H34" stroke="${ink}" stroke-width="11"/>${arm(-1,o.idle?2:o.l??0)}${arm(1,o.idle?2:o.rgt??1)}<circle r="5" fill="#f8d488"/></g>`);
};
SIZE.courier4Letter=[144,26,96];
ART.courier4Letter=(w,d,h,o)=>{
  const [a,b]=P(0,d,h);
  return cube(0,13,0,w,13,h,MAT.card)+`<g transform="matrix(${C} .5 0 1 ${a} ${b})" stroke="#895f36" stroke-width="2">
  <path d="M0 96L72 33L144 96Z" fill="#f4d7a3"/><path d="M0 0H144L72 58Z" fill="#fff2d7"/>
  ${o.seal?`<circle cx="72" cy="53" r="22" fill="#ad3035"/><circle cx="72" cy="51" r="17" fill="#de4b3a" stroke="#ffad68"/><path d="M61 51L72 39L83 51L72 63Z" fill="#ffb873"/>`:""}
  ${o.seal===2?'<path d="M75 29L62 46L73 52L65 76L82 51L72 44Z" fill="#fff2d7" stroke="#5a2731"/>':""}</g>`;
};

const [PIGEON,CHAPPE,CHAPPESPEED,SECRECY,WARPEACE,DESIGNNET]=(()=>{
  const step4=(n,h,b,view,r="",legend=EX)=>({
    n,h,b:"<p>"+b+"</p>",r,legend,k:"직접 해보기",
    c:S=>{const [ui,msg]=view(S);return (ui?ctl(ui):"")+"<p>"+msg+"</p>";},
    hud:S=>[view(S)[2]],scene:S=>view(S)[3]
  });
  const lesson=(id,title,sub,key,state,steps)=>({id,title,sub,key,legend:EX,
    init:()=>({step:0,part:0,...state}),goals:[0,2,4,6].map(i=>[steps[i].h,i]),
    hud:S=>steps[S.step].hud(S),steps});
  const choose=(s,k,t,a)=>picks(t,k,a,s[k]);
  const slide=(s,k,t,min,max,u,inc=1)=>range(t,k,s[k],min,max,inc,s[k]+u,min+u,max+u);
  const bird="courier4Bird",tower="courier4Tower",letter="courier4Letter";
  const route=(items,flow=1,space=210)=>{
    const B=items.map(([art,,opts,id],i)=>part(art,id||art+i,(i-(items.length-1)/2)*space,0,opts));
    const L=B.map((b,i)=>(i%2?above:under)(b,items[i][1]));
    const W=B.slice(1).map((b,i)=>link(B[i],b,{flow:flow?{...go2(1.7),rev:flow<0}:null}));
    return {B,L,W};
  };
  const compare=(names,vals,u,scale)=>{
    const B=chart(vals,{sp:175,w:74,unit:scale,tone:i=>["acc","sun","teal"][i]});
    return {B,L:B.flatMap((b,i)=>[under(b,names[i]),above(b,num1(vals[i])+u)]),V:[[0,0,180]]};
  };
  const person=(name,m="acc")=>["person",name,{m,h:78}],doc=name=>["doc",name,{w:62,h:80}];
  const dove=(name,left=false)=>[bird,name,{left},"dove"];
  const home=(name,id="home")=>[tower,name,{loft:true,h:75},id];
  const pigeon=lesson("pigeon","전서구","비둘기에게 답장을 맡길 수 있을까요?","귀소 본능 방향 무게 거리",
    {loft:0,hours:4,sheets:2,way:0,flock:2,news:0,reply:0},[
    step4("집 찾기","주소 대신 집을 기억해요","집에 돌아가는 선수가 쪽지를 나른다고 생각해 봐요. 이렇게 소식을 전하는 비둘기가 <b>전서구</b>예요.",s=>{
      const a=s.loft?"동쪽":"서쪽";
      return [choose(s,"loft","어느 집에서 자랐나요?",["서쪽","동쪽"]),a+" 집으로 돌아가려 해요. 쪽지에 쓴 주소를 따라가지는 않아요.",["목적지",a],route([home("서쪽","west"),dove("집 찾기",!s.loft),home("동쪽","east")],0)];
    },"태양과 냄새 같은 여러 단서를 써요. 낯선 곳에서 방향을 찾는 과정은 아직 연구 중이에요."),
    step4("하루 거리","해가 지기 전 어디까지 갈까요?","하루에 시속 50km로 나는 시간만 세어 봐요. 예시로 집까지 거리는 250km예요.",s=>{
      const km=50*s.hours;
      return [slide(s,"hours","나는 시간",1,8,"시간"),"50 × "+s.hours+" = <b>"+km+"km</b>. "+(km>=250?"집까지 갈 시간이 돼요.":(250-km)+"km가 남아요."),["하루 거리",km+"km",1],compare(["날 수 있는 거리","집까지"],[km,250],"km",.48)];
    },"바람이나 쉬는 시간에 따라 하루에 가는 거리가 달라져요.",SIM),
    step4("쪽지 무게","통까지 저울에 올려요","작은 통이 2g, 종이가 한 장에 1g이라고 해요. 예시로 짐을 5g 이내로 꾸려 봐요.",s=>{
      const g=2+s.sheets;
      return [slide(s,"sheets","종이",1,6,"장"),"통과 종이를 합쳐 "+g+"g이에요. "+(g>5?(g-5)+"장을 빼면 맞아요.":"더 실을 수 있는 무게는 "+(5-g)+"g이에요."),["짐",g+"g",1],route([["pack","통 2g"],["doc",s.sheets+"장",{w:60,d:s.sheets*16,h:70}],dove(g>5?"초과":"준비 끝")],0)];
    },"연습용 한도예요. 실제로는 작은 쪽지를 말아 다리의 가벼운 통에 넣기도 했어요.",SIM),
    step4("한쪽 길","날려 보낼 곳을 골라요","항구에서 기른 새를 산에 데려왔어요. 이제 어느 쪽으로 소식을 보낼 수 있을까요?",s=>[
      choose(s,"way","보낼 방향",["산 → 항구","항구 → 산"]),s.way?"항구는 이미 집이에요. 이 새에게 산으로 돌아가라고 할 수 없어요.":"산에서 풀면 항구로 쪽지를 가져가요.",["전달",s.way?"어려워요":"가능해요"],route([person("산"),dove(s.way?"집에 있음":"날아가는 중"),home("항구")],s.way?0:1)]),
    step4("여러 마리","같은 글을 한 번 더 보내요","첫 새가 길을 잃고 나머지는 집에 닿는 날이에요. 같은 쪽지를 몇 마리에게 맡길까요?",s=>{
      const B=seq(s.flock,i=>part(bird,"bird"+i,(i-1)*160,0,{left:i===0}));
      return [slide(s,"flock","보낸 새",1,4,"마리"),s.flock===1?"소식도 함께 끊겼어요.":"사본 "+(s.flock-1)+"통이 닿아요. 같은 소식을 여러 사건으로 세지 마세요.",["도착",s.flock-1+"통",1],{B,L:B.map((b,i)=>under(b,i?"도착":"길 잃음"))}];
    },"잡히거나 길을 잃을 수 있어요. 날씨가 나쁘면 여러 마리가 함께 늦을 수도 있어요.",SIM),
    step4("첫 소식","누가 새를 기다릴까요?","옛 군대는 멀리 떨어진 곳의 보고를 받고, 신문사는 먼 곳의 새 소식을 받는 데 전서구를 쓰기도 했어요.",s=>[
      choose(s,"news","받는 곳",["본부","신문사"]),s.news?"기자는 취재한 내용을 줄여 보내고 편집자가 기사로 다듬어요.":"현지에서 상황을 짧게 적어 보내면 본부에서 읽어요.",["쪽지",s.news?"취재 메모":"보고"],route([dove("전서구"),doc(s.news?"기사 초안":"보고서"),["crowd",s.news?"편집자":"본부",{n:s.news?3:6}]])]),
    step4("답장 준비","반대편 새를 미리 데려와요","섬에서 육지로 보낸 편지에 답하려고 해요. 육지에 어떤 새가 있어야 할까요?",s=>[
      choose(s,"reply","육지에서 풀 새",["육지 출신","섬 출신"]),s.reply?"섬에서 기른 새를 배로 미리 옮겨 뒀어요. 답장을 붙여 풀면 돼요.":"첫 편지를 가져온 새는 집에 도착했어요. 섬으로 갈 새가 따로 필요해요.",["답장",s.reply?"출발":"대기"],route([home("섬"),dove("답장",!!s.reply),person("육지")],s.reply?-1:0)])
  ]);

  const towers=(count,active,l=0,rgt=1)=>{
    const B=seq(count,i=>part(tower,"post"+i,(i-(count-1)/2)*(count>4?138:183),0,{idle:i>=active,l,rgt}));
    return {B,L:[under(B[0],"출발"),under(B[count-1],active===count?"도착":"대기")],
      W:B.slice(1).map((b,i)=>link(B[i],b,{flow:i+1<active?go2():null}))};
  };
  const positions=["위","옆","아래"],letters="가나다라마바사아자";
  const chappe=lesson("chappe-semaphore","샤프의 수기 신호탑","두 팔을 움직여 먼 도시와 이야기해요.","샤프 프랑스 망원경 코드북",
    {cities:3,l:0,rgt:1,reach:1,entry:0,sight:15,night:0,worker:0},[
    step4("먼 도시","사람 대신 모양이 건너가요","멀리 선 친구가 손짓을 따라 하듯, 1790년대 프랑스에서 샤프 형제는 탑의 막대로 소식을 전하는 <b>수기 신호탑</b>을 발전시켰어요.",s=>[
      slide(s,"cities","서로 보이는 탑",2,5,"곳"),"출발 탑을 빼고 "+(s.cities-1)+"곳에서 앞 탑의 모양을 읽어요.",["구간",s.cities-1+"개"],towers(s.cities,s.cities)]),
    step4("양팔 조작","두 팔로 ‘바’를 만들어 봐요","가운데 막대를 가로로 고정해요. 연습용 글자판에서 왼팔은 줄, 오른팔은 칸을 골라요. 가부터 자까지 세 글자씩 놓았어요.",s=>{
      const c=letters[s.l*3+s.rgt];
      return [choose(s,"l","왼팔",positions)+choose(s,"rgt","오른팔",positions),"지금은 <b>"+c+"</b>예요. "+(c==="바"?"둘째 줄 셋째 칸을 찾았어요!":"둘째 줄 셋째 칸을 찾아보세요."),["글자",c,1],towers(3,3,s.l,s.rgt)];
    },"실제로는 가운데 막대도 돌렸어요."),
    step4("이어 보내기","망원경으로 보고 따라 해요","앞 탑을 보고 양팔을 맞추면 뒤 탑에서 그 모양을 볼 수 있어요. 한 곳씩 신호를 넘겨 보세요.",s=>[
      slide(s,"reach","신호를 올린 탑",1,4,"번째"),s.reach===4?"마지막 탑까지 같은 글자가 왔어요.":"회색 팔은 아직 기다려요. 다음 차례는 "+(s.reach+1)+"번째 탑이에요.",["전달",s.reach-1+" / 3",1],towers(4,s.reach,s.l,s.rgt)]),
    step4("신호 책","두 모양으로 한 문장을 찾아요","사전의 쪽과 줄을 찾듯 <b>코드북</b>에서 약속한 뜻을 찾아요. 연습장 첫 신호는 3쪽, 다음 신호는 줄 번호예요.",s=>{
      const v=["배가 떠남","다리 닫힘","곡식 도착"][s.entry];
      return [choose(s,"entry","3쪽에서 읽을 줄",["1줄","2줄","3줄"]),"두 신호를 합쳐 읽으면 ‘"+v+"’이에요.",["뜻",v],route([[tower,"3쪽",{l:2,rgt:0}],[tower,s.entry+1+"줄",{rgt:s.entry}],doc(v)])];
    },"중간 탑에서는 책의 뜻을 몰라도 눈에 보이는 모양을 옮길 수 있었어요."),
    step4("탑 간격","얼마나 멀리까지 보이나요?","평평한 60km 길에 탑을 세워요. 다음 탑의 팔이 보이는 거리만큼 간격을 벌려 보세요.",s=>{
      const n=Math.ceil(60/s.sight);
      return [slide(s,"sight","팔을 알아보는 거리",15,30,"km",5),n+"구간으로 똑같이 나누면 간격은 "+60/n+"km예요. 양 끝을 포함해 탑은 "+(n+1)+"곳이에요.",["필요한 탑",n+1+"곳",1],towers(n+1,n+1)];
    },"산등성이가 가리거나 안개가 끼면 거리만으로는 자리를 정할 수 없어요.",SIM),
    step4("전신의 등장","어두워지면 팔이 사라져요","프랑스에서는 전기 전신이 퍼지면서 눈으로 읽던 탑들이 차츰 자리를 내줬어요.",s=>[
      choose(s,"night","빛이 드는 때",["맑은 낮","깊은 밤"]),s.night?"조명 없는 탑의 팔을 구별하기 어려워 전달이 멈춰요.":"밝은 하늘을 배경으로 팔의 각도를 읽어요.",["눈으로 전달",s.night?"중단":"진행"],towers(3,s.night?1:3)] ,"전선을 따라 신호를 보내는 방법은 telegraph에서 만나요."),
    step4("탑지기","팔이 움직이는 동안 기다려요","막대가 돌아가는 도중에도 다른 글자처럼 보일 수 있어요. 탑지기라면 언제 옮길까요?",s=>[
      choose(s,"worker","앞 탑의 상태",["회전 중","신호 확정"]),s.worker?"정해진 모양을 확인하고 두 번째 탑에 옮겼어요.":"아직 옮기지 마세요. 지나가는 모양을 그대로 베끼면 다른 뜻이 돼요.",["탑지기",s.worker?"전달":"관찰"],route([[tower,"앞 탑",{l:s.worker?0:1}],person("탑지기","sun"),[tower,"다음 탑",{idle:!s.worker}]],s.worker)])
  ]);
  // 한 구간에서 신호 하나를 읽고 옮기는 동안 뒤 구간도 함께 작업한다.
  const time=(n,k,t)=>(n+k-1)*t;
  const speed=lesson("chappe-speed","수기 신호의 속도","첫 글자와 끝 글자는 언제 도착할까요?","전달 시간 압축 대기열 비용",
    {sec:10,len:8,posts:4,zip:0,queue:2,light:1,km:60,staff:2},[
    step4("한 모양","읽고 맞추는 시간을 재요","박자를 맞춰 합주하듯 한 박자에 한 글자씩 옮겨요. 한 구간에서 팔을 읽고 따라 할 시간을 정해요.",s=>[
      slide(s,"sec","한 박자",5,20,"초",5),"예시로 1분에 60 ÷ "+s.sec+" = "+60/s.sec+"글자를 넘겨요.",["분당",60/s.sec+"글자",1],route([[tower,"보내기"],["clock",s.sec+"초",{t:s.sec/60}],[tower,"따라 하기"]])],"뒤 단계에서도 이 박자를 써요.",SIM),
    step4("끝 글자","끝 글자는 언제 닿을까요?","탑이 동시에 일해요. 첫 글자는 구간마다 한 박자, 그 뒤엔 한 박자마다 한 글자씩 닿아요.",s=>{
      const first=(s.posts-1)*s.sec,last=time(s.len,s.posts-1,s.sec);
      return [slide(s,"len","글자 수",1,30,"자")+slide(s,"posts","탑 수",2,5,"곳"),"첫 글자 "+first+"초에 "+(s.len-1)+"박자를 더해요. 끝 글자는 <b>"+last+"초</b>에 닿아요.",["끝 글자",last+"초",1],compare(["첫 글자","끝 글자"],[first,last],"초",185/last)];
    },"",SIM),
    step4("압축","한 문장을 두 신호로 줄여요","‘오늘아침에배가떠났어요’를 글자마다 보내거나, 신호 책의 쪽과 줄로 보내 보세요. 이렇게 줄이는 일을 <b>압축</b>이라고 해요.",s=>{
      const full="오늘아침에배가떠났어요".length,n=s.zip?2:full,t=time(n,s.posts-1,s.sec);
      return [choose(s,"zip","보낼 방법",["글자마다","쪽과 줄"]),n+"신호로 "+t+"초 걸려요. 두 신호로 줄이면 글자별 전송보다 "+(full-2)*s.sec+"초를 아껴요.",["신호",n+"개",1],compare(["글자마다","선택한 방법"],[full,n],"개",15)];
    },"보내는 곳과 받는 곳이 같은 문장을 같은 자리에 적어 두어야 해요.",SIM),
    step4("기다리는 줄","먼저 온 편지가 길을 써요","한 줄로 서는 매표소처럼 출발 탑은 한 번에 한 통씩 받아요. 앞 편지는 한 통에 네 신호씩이에요.",s=>[
      slide(s,"queue","앞선 편지",0,4,"통"),"내 첫 신호를 시작하기까지 "+s.queue+" × 4 × "+s.sec+"초를 기다려요.",["대기",s.queue*4*s.sec+"초",1],route([person("나"),["drawers","앞 "+s.queue+"통",{r:1,c:4,open:s.queue-1}],[tower,"출발"]])],"마지막 탑의 수신을 기다리지 않고 바로 다음 편지를 받아요.",SIM),
    step4("해질 무렵","남은 낮에 얼마나 보낼까요?","해가 지기 전 마지막 탑에 도착하는 글자만 세어 봐요. 첫 글자가 가는 박자도 필요해요.",s=>{
      const n=Math.max(0,Math.floor(s.light*60/s.sec)-(s.posts-2));
      return [slide(s,"light","남은 낮",0,5,"분"),n?"지금 시작하면 "+n+"글자까지 닿아요.":"첫 글자도 도착할 시간이 없어요.",["도착",n+"자",1],route([["clock","남은 낮",{t:s.light/6}],[tower,n+"자",{idle:!n}]],n)];
    },"밤에는 조명 없는 팔을 읽기 어려워요. 다음 날까지 기다리는 시간도 고려해요.",SIM),
    step4("말과 비교","같은 거리를 누가 먼저 갈까요?","예시로 말은 시속 15km, 탑 간격은 15km예요. 앞에서 정한 글자 수와 박자를 써요.",s=>{
      const a=s.km/15*60,b=time(s.len,s.km/15,s.sec)/60;
      return [slide(s,"km","거리",15,90,"km",15),s.len+"글자를 보내면 말은 "+a+"분, 탑은 "+num1(b)+"분 걸려요.",["차이",num1(a-b)+"분",1],compare(["말","신호탑"],[a,b],"분",200/a)];
    },"말은 원본을 실어 나를 수 있어요. 탑은 보이는 신호로 바꿔야 해요.",SIM),
    step4("사람의 시간","빈 탑도 지킬 사람이 필요해요","탑마다 하루 8시간씩 자리를 지켜요. 한 시간 일한 한 사람의 몫을 비용 한 칸으로 세어 봐요.",s=>{
      const cost=s.posts*s.staff*8;
      return [slide(s,"staff","탑마다 일하는 사람",1,4,"명"),"탑 "+s.posts+"곳 × "+s.staff+"명 × 8시간으로 하루 "+cost+"칸이에요.",["하루 비용",cost+"칸",1],route([["crowd",s.staff+"명",{n:s.staff}],[tower,s.posts+"곳"],["clock","8시간",{t:8/12}]],0)];
    },"소식이 뜸해도 드는 비용이에요. 탑을 짓고 고치는 값은 따로 들어요.",SIM)
  ]);

  const shift=(word,n)=>[...word].map(c=>String.fromCharCode(65+(c.charCodeAt(0)-65+n+26)%26)).join("");
  const sealName=["찍기 전","온전함","갈라짐"];
  const secrecy=lesson("courier-secrecy","위조와 가로채기 막기","누가 썼고 도중에 열렸는지 살펴봐요.","밀랍 봉인 패자 암호 서명",
    {fake:1,seal:0,pass:0,copies:0,moveBy:3,check:0,need:0},[
    step4("수상한 글","익숙한 이름만 믿어도 될까요?","남의 이름을 흉내 내어 가짜 문서를 만들면 <b>위조</b>예요. 장부에는 8자루라고 적혀 있어요.",s=>[
      choose(s,"fake","도착한 요청서",["8자루","80자루"]),s.fake?"장부와 달라요. 잘못 적었을 수도 있으니 보낸 곳에 확인해요.":"수량은 맞아요. 누가 보냈는지는 따로 확인해요.",["장부와 대조",s.fake?"불일치":"일치"],route([doc("장부 8"),person("담당자"),doc(s.fake?"요청 80":"요청 8")],0)]),
    step4("밀랍 봉인","봉투를 열면 무엇이 남나요?","봉투 덮개에 녹인 밀랍을 떨어뜨리고 도장을 눌러 <b>봉인</b>해요. 찍은 뒤 뜯어서 자국을 살펴보세요.",s=>[
      choose(s,"seal","봉투 다루기",["새 봉투","도장 찍기","봉인 깨기"]),["지금은 열어도 흔적이 남지 않아요.","두 면에 걸친 도장 무늬가 이어져 있어요.","틈이 생겼어요. 운반 중에 깨졌을 수도 있으니 까닭을 확인해요."][s.seal],["밀랍",sealName[s.seal],1],route([[letter,sealName[s.seal],{seal:s.seal}],person("받는 이",s.seal===2?"bad":"teal")],0,265)],"봉인은 뜯은 흔적을 살피는 단서예요. 내용을 감춰 주는 암호와는 역할이 달라요."),
    step4("말과 패","패자를 빌려 왔다면요?","열쇠를 주운 사람처럼 남의 통행증을 들고 올 수도 있어요. 연습으로 패자와 약속한 말 ‘솔잎’을 함께 확인해요.",s=>[
      choose(s,"pass","패자를 보여 준 사람의 대답",["솔방울","솔잎"]),s.pass?"두 조건이 맞아 통과해요. 약속한 말도 새어 나갈 수 있어요.":"말이 달라요. 통행증을 가진 사람의 신분을 다시 살펴요.",["판정",s.pass?"통과":"보류"],route([person("여행자"),["safe",s.pass?"일치":"불일치",{m:s.pass?"green":"bad"}],person("역지기","sun")],0)]),
    step4("두 갈래","한 길이 막히면 어떻게 할까요?","북쪽 다리가 끊겼어요. 한 통을 반으로 나눠 보내는 방법과 같은 글을 두 벌 보내는 방법을 견줘요.",s=>{
      const a=part("doc","start",-215,0),b=part("person","end",215,0),u=part("mail","north",0,-140,{st:"off"}),v=part("mail","south",0,140);
      return [choose(s,"copies","두 길에 나눠 싣기",["절반씩","한 벌씩"]),s.copies?"남쪽으로 온 한 벌만 읽어도 내용이 다 있어요.":"앞부분이 북쪽에서 막혀 뒷부분만 읽을 수 있어요.",["받은 내용",s.copies?"전체":"절반"],{B:[a,b,u,v],L:[above(u,"북쪽 막힘"),under(v,s.copies?"한 벌":"절반")],W:[link(a,u),link(u,b),link(a,v,{flow:go2()}),link(v,b,{flow:go2()})]}];
    },"같은 글이 여러 길로 가면 도중에 남이 볼 기회도 늘어요."),
    step4("글자 밀기","Z 다음에는 A로 돌아와요","알파벳을 둥글게 놓고 각 글자를 같은 칸만큼 앞으로 옮겨요. 예를 들어 한 칸 밀면 BAY는 CBZ가 돼요.",s=>{
      const v=shift("BAY",s.moveBy);
      return [slide(s,"moveBy","밀어낼 칸",1,25,"칸"),"BAY → <b>"+v+"</b>. 거꾸로 "+s.moveBy+"칸 가면 "+shift(v,-s.moveBy)+"가 돼요.",["바뀐 글",v,1],{B:row([...v].map(t=>({t,tone:"acc"}))),L:[]}];
    },"옛 암호의 원리를 보는 놀이예요. 실제 비밀을 지키는 데 쓰지 않아요.",SIM),
    step4("빗나간 신호","팔 하나를 잘못 봤어요","가상 마을에서 오른팔을 들면 ‘다리 닫힘’, 옆으로 펴면 ‘열림’이에요. 안개 속에서 닫힘을 열림으로 읽었어요.",s=>[
      choose(s,"check","나루의 선택",["바로 출발","다시 확인"]),s.check?"안개가 걷힌 뒤 든 팔을 확인해 헛걸음을 막았어요.":"수레가 닫힌 다리까지 갔다가 되돌아왔어요.",["결과",s.check?"대기":"헛걸음"],route([[tower,"보낸 모양",{rgt:0}],[tower,"읽은 모양",{rgt:s.check?0:1}],person("나루")])]),
    step4("서명과 암호","무엇을 지키고 싶나요?","열어 본 흔적, 글을 읽을 권한, 보낸 이의 신원은 서로 다른 단서가 필요해요.",s=>[
      choose(s,"need","확인할 것",["뜯긴 흔적","내용 보호","보낸 사람"]),["밀랍이 갈라졌는지 살펴요.","받는 쪽이 풀어 읽도록 글을 바꿔요.","믿을 만한 견본과 도장 무늬를 맞춰 봐요."][s.need],["단서",["봉인","암호","도장"][s.need]],route([[letter,"문서",{seal:s.need===0?2:1}],s.need===1?["safe","내용 보호"]:doc(s.need?"견본":"점검 기록")],0,255)],"오늘날의 암호와 전자 서명은 sec에서 더 알아봐요.")
  ]);
  const kinds=["변방 경보","세금 장부","가족 편지"];
  const war=lesson("war-peace","전쟁 때와 평소 쓰임","같은 길에서 누구의 소식이 먼저 갈까요?","변방 경보 세금 우편 시민",
    {kind:0,firstMail:1,trips:5,after:0,delay:3,publicUse:0,owner:0},[
    step4("길의 쓰임","같은 길에 다른 짐이 올라요","학교 복도가 쉬는 시간과 수업 때 다르듯 나라의 길도 때에 따라 달리 쓰였어요. 어떤 소식인지 분류해 봐요.",s=>[
      choose(s,"kind","전할 소식",kinds),["변방의 급한 상황을 알리는 경보예요.","평소에도 해마다 오가는 나라 문서예요.","개인 안부예요. 공공 역을 이용하지 못할 때도 있었어요."][s.kind],["분류",["긴급 보고","일상 행정","개인 소식"][s.kind]],route([person(["파수꾼","관리","가족"][s.kind]),doc(kinds[s.kind]),person(["본부","관청","친척"][s.kind],"sun")])]),
    step4("먼저 갈 글","자리 하나를 누구에게 줄까요?","오늘 경보는 즉시, 장부는 내일, 편지는 일주일 안에 닿아야 해요. 마감이 가까운 순으로 보내요.",s=>[
      choose(s,"firstMail","첫 편 고르기",kinds),s.firstMail?"경보를 미루면 기한을 넘겨요. 세 소식의 마감을 다시 보세요.":"경보부터 보내고 장부와 편지를 차례로 실어요.",["첫 편",kinds[s.firstMail]],route([doc(kinds[s.firstMail]),["clock",["즉시","내일","일주일"][s.firstMail],{t:[0,.15,.95][s.firstMail]}]])]),
    step4("마을 부담","급한 왕래가 늘면 누가 바쁠까요?","한 번 왕래할 때 마을에서 말 먹이 두 묶음을 내는 예시예요. 평소 하루 세 번과 비교해요.",s=>{
      const n=s.trips*2;
      return [slide(s,"trips","전쟁 때 하루 왕래",2,9,"번"),"평소 6묶음과 비교하면 "+(n===6?"같아요.":Math.abs(n-6)+"묶음 "+(n>6?"더 들어요.":"덜 들어요.")),["하루 먹이",n+"묶음",1],compare(["평소","전쟁 때"],[6,n],"묶음",10)];
    },"평소라도 먼 길을 자주 오가면 부담이 커져요. 횟수와 한 번에 드는 양을 함께 봐요.",SIM),
    step4("남겨진 길","전쟁이 끝난 뒤에도 길은 남아요","길과 쉬는 곳은 다시 쓸 수 있어요. 평소 그 길을 오갈 사람이 무엇을 가져갈지 살펴봐요.",s=>[
      choose(s,"after","길을 쓰는 사람",["관리","상인"]),s.after?"상인은 장터까지 물건을 옮기며 다른 고장의 값도 전해요.":"관리는 마을의 수확 기록을 모아 관청에 내요.",["목적지",s.after?"장터":"관청"],route([person(s.after?"상인":"관리"),s.after?["pack","상품"]:doc("수확 기록"),["crowd",s.after?"장터":"관청",{n:s.after?8:3}]])],"길을 함께 쓰더라도 나라에서 기르는 말을 빌릴 자격은 따로 정했어요."),
    step4("늦은 알림","이미 모인 뒤에 취소가 왔어요","가상 마을에서 오늘 모임 취소를 알렸어요. 이틀 뒤 아침에 모이는데 소식은 며칠 뒤 저녁에 닿을까요?",s=>[
      slide(s,"delay","소식이 걸린 날",1,5,"일"),s.delay<2?"전날 저녁에 알아서 모이지 않아도 돼요.":"약속한 아침을 넘겨 사람들이 헛걸음했어요.",["도착",s.delay+"일 뒤"],compare(["모임 날","도착일"],[2,s.delay],"일 뒤",34)],"같은 소식도 언제 도착하는지에 따라 쓸모가 달라져요."),
    step4("우편의 문","개인 편지도 받기 시작해요","유럽 일부 지역에서는 왕실 소식을 나르던 조직이 요금을 받고 개인 편지도 전하면서 <b>우편</b> 서비스가 자랐어요.",s=>[
      choose(s,"publicUse","창구 규칙",["공문만","요금 내면 접수"]),s.publicUse?"가족 편지를 맡기고 정해진 출발을 기다려요.":"가족 편지는 직접 가거나 아는 사람에게 부탁해야 해요.",["가족 편지",s.publicUse?"접수":"제한"],route([person("주민"),["mail","편지"],["drawers","창구",{open:s.publicUse?2:-1}]],s.publicUse)]),
    step4("누구의 글","보낸 사람과 목적을 구별해요","같은 관리가 같은 날 쓴 편지 두 통이에요. 나라 일을 위한 글인 <b>공문</b>만 역에서 받는다면 어느 쪽이 갈까요?",s=>[
      choose(s,"owner","관리의 편지",["세금 보고","부모님 안부"]),s.owner?"관리가 써도 집안 안부는 개인 편지예요.":"업무로 쓴 보고서라 역에서 받아요.",["성격",s.owner?"개인 편지":"공문"],route([person("관리"),doc(s.owner?"안부":"보고"),person(s.owner?"부모님":"역지기","sun")],s.owner?0:1)])
  ]);

  // 도시 사이 20km씩 아홉 구간. 우회로는 가운데 구간을 대신하는 별도 길이다.
  const map=(n,spare=false,cut=false)=>{
    const B=seq(10,i=>part("crowd","city"+i,(i<5?i-2:7-i)*146,i<5?-100:100,
      {w:75,d:66,n:3,m:i>n||cut&&!spare&&i>=5?"off":i===0||i===9?"sun":"teal"}));
    const W=seq(n,i=>link(B[i],B[i+1],i===4&&cut?{tone:"bad"}:{flow:cut&&!spare&&i>4?null:go2(2,"sun",1)}));
    if(spare) W.push({p:[[335,-100,2],[411,-100,2],[411,100,2],[335,100,2]],tone:"acc",flow:go2()});
    return {B,W,L:[above(B[0],"출발"),under(B[9],"끝 도시")]};
  };
  const design=s=>{
    const stations=180/s.gap,workers=stations*s.team,horses=stations*s.mounts;
    const cost=workers+horses*2+s.spare*12;
    const hours=180/(s.gap===20?10:15)+(stations-1)*.1;
    const score=(hours<=15?40:20)+(cost<=80?30:0)+30*s.spare;
    return {stations,workers,horses,cost,hours,score};
  };
  const net=lesson("design-net","나라 소식망 설계하기","도시 열 곳을 잇고 다리가 끊긴 날을 시험해요.","소식망 비용 우회로 봉수 파발 전서구 전신",
    {roads:6,gap:10,team:1,mounts:1,mode:0,spare:0,cut:1,wire:0},[
    step4("도시 지도","열 도시를 한 줄로 이어요","구슬을 꿰듯 위쪽 왼편부터 오른쪽으로, 다시 아래쪽 왼편까지 이어요. 도시 사이는 예시로 20km예요.",s=>[
      slide(s,"roads","이은 구간",0,9,"개"),"출발지를 포함해 "+(s.roads+1)+"곳이 이어졌어요. "+(s.roads===9?"완성했어요!":"아직 "+(9-s.roads)+"곳이 남았어요."),["이은 거리",s.roads*20+"km",1],map(s.roads)],"다음 단계부터는 아홉 구간을 다 이은 180km 길로 시험해요.",SIM),
    step4("세 조건","예산과 마감에 맞춰 봐요","역 간격 10km면 시속 15km, 20km면 지쳐서 시속 10km로 가정해요. 중간 교대는 6분, 우회로는 비용 12칸이에요.",s=>{
      const d=design(s);
      return [pickN("역 간격","gap",[10,20],s.gap,"km")+choose(s,"spare","우회로",["없음","추가"]),num1(d.hours)+"시간, 비용 "+d.cost+"칸이에요. "+(s.spare?"다리가 끊겨도 이어져요.":"가운데 다리가 약점이에요."),["예산",d.cost+" / 80",1],map(9,s.spare)];
    },"",SIM),
    step4("역마다 배치","말과 사람이 몇이나 필요할까요?","출발지와 중간 역에만 말과 사람을 둬요. 한 명은 한 칸, 말 한 마리는 두 칸으로 계산해요.",s=>{
      const d=design(s);
      return [pickN("역마다 사람","team",[1,2,3],s.team,"명")+pickN("역마다 말","mounts",[1,2,3],s.mounts,"마리"),"180 ÷ "+s.gap+" = "+d.stations+"곳에 사람 "+d.workers+"명과 말 "+d.horses+"마리를 둬요.",["총비용",d.cost+"칸",1],compare(["사람","말"],[d.workers,d.horses],"",3.5)];
    },"여분은 다음 편에 써요.",SIM),
    step4("섞어 쓰기","급한 알림과 원본을 나눠요","원본은 파발로 보내고 짧은 경보를 먼저 보낼 수 있어요. 맑은 낮, 봉수는 구간마다 2분, 새는 집까지 시속 60km로 잡아요.",s=>{
      const h=design(s).hours,v=[h,9*2/60,180/60][s.mode];
      return [choose(s,"mode","첫 알림",["파발만","봉수 추가","전서구 추가"]),["원본이 올 때까지 기다려요.","약속한 경보만 먼저 알려요.","끝 도시에서 기른 새가 짧은 글을 먼저 날라요."][s.mode],["첫 알림",num(v*60)+"분",1],compare(["첫 알림","원본"],[v*60,h*60],"분",.16)];
    },"추가 수단은 이미 준비돼 있다고 봐요. 설계 점수는 원본이 가는 길만 따져요.",SIM),
    step4("다리 시험","가운데 길을 끊어 봐요","두 줄을 잇는 다리가 끊겼을 때도 원본이 도착해야 해요. 별도 길을 놓고 표시가 어떻게 바뀌는지 보세요.",s=>[
      choose(s,"cut","다리",["멀쩡함","끊김"])+choose(s,"spare","우회로",["없음","추가"]),s.cut?(s.spare?"바깥길로 돌아 열 곳이 이어져요.":"아래쪽 다섯 도시로 갈 수 없어요."):"가운데 다리를 지날 수 있어요.",["연결",s.cut&&!s.spare?"5곳":"10곳",1],map(9,s.spare,s.cut)]),
    step4("설계 점수","세 조건을 함께 채워요","평소 15시간 이내면 40점, 넘으면 20점이에요. 비용 80칸 이하와 다리 고장에도 전달 성공은 각각 30점이에요.",s=>{
      const d=design(s);
      return [pickN("역 간격","gap",[10,20],s.gap,"km")+choose(s,"spare","우회로",["없음","추가"]),num1(d.hours)+"시간, "+d.cost+"칸이에요. "+(d.cost>80?"역마다 둔 말과 사람도 조정해 보세요.":d.score===100?"세 조건을 다 채웠어요!":"간격과 우회로를 바꿔 보세요."),["총점",d.score+"점",1],compare(["시간","비용","연결"],[d.hours<=15?40:20,d.cost<=80?30:0,s.spare*30],"점",4)];
    },"",SIM),
    step4("다음 시대","전선이 생겨도 길이 필요할까요?","전기 전신이 등장하며 탑이 서로 보이지 않아도 전선으로 글의 내용을 전할 수 있게 됐어요. 이제 무엇을 보낼까요?",s=>[
      choose(s,"wire","보낼 것",["짧은 소식","봉인한 원본"]),s.wire?"봉인한 종이 자체는 사람이 가져가야 해요.":"내용을 신호로 바꾸면 전선을 따라 전할 수 있어요.",["수단",s.wire?"운반":"전신"],s.wire?route([[letter,"원본",{seal:1}],person("전달자"),person("수신자","sun")]):route([doc("글"),["hub","전신국"],doc("받은 글")])],"전기 신호로 글자를 보내는 이야기는 telegraph에서 이어져요.")
  ]);
  return [pigeon,chappe,speed,secrecy,war,net];
})();
