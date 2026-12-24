"use strict";
const [WHEREPLUS,SORTPAGE,CALCCOL,TYPES,NULLS]=(()=>{
  const book={
    flowers:{cols:["id","name","color","price"],rows:[
      [1,"장미","빨강",3000],[2,"튤립","노랑",2500],[3,"백합","하양",4000],[4,"해바라기","노랑",3500],
      [5,"안개꽃","하양",1500],[6,"수국","파랑",6000],[7,"카네이션","빨강",2000],[8,"데이지","하양",1200]]},
    // 꽃집의 가상 예약 장부
    gifts:{cols:["id","code","due","fee","note","paid"],rows:[
      [1,"9","2026-03-05",0,"",1],[2,"10","2026-02-28",null,null,0],
      [3,"2","2026-03-12",3000,"문 앞",1],[4,"12","2026-04-01",1500,"경비실",0]]}
  };
  const value=v=>v===null?"NULL":v===""?"''":String(v);
  // 같은 조작에서 설명, 숫자판, 그림은 한 번 실행한 결과를 공유해요.
  function run(S,sql){
    const seed=42+(S.drawNo||0);
    if(S.last?.sql!==sql||S.last.seed!==seed){
      S.last={sql,seed,...SQLX.db(book,seed).run(sql)};
      S.runs=(S.runs||0)+1;
    }
    return S.last;
  }
  const stats=r=>[["읽은 줄",r.read+"줄",0],["남은 줄",r.error?"오류":r.rows.length+"줄",1]];
  function grid(r,art="db",mark=()=>false){
    const rows=r.error?[]:r.rows, cols=r.error?["SQL"]:r.cols;
    const widths=cols.map((c,i)=>Math.max(60,...[c,...rows.map(a=>value(a[i]))].map(t=>textW(t,17)+24)));
    const x0=50-widths.reduce((s,w)=>s+w+5,0)/2, y0=-rows.length*19;
    const source=part(art,"source",x0-112,y0+32,{m:r.error?"bad":rows.length?"acc":"steel"});
    const B=[source], L=[above(source,r.error?"다시 확인":rows.length+"줄")];
    let x=x0;
    cols.forEach((c,i)=>{
      const w=widths[i];
      B.push({id:"head"+i,x,y:y0-42,z:0,w,d:34,h:15,top:c,ts:16,tone:"dark"});
      rows.forEach((a,j)=>{
        const t=value(a[i]);
        B.push({id:"cell:"+JSON.stringify(a[0])+":"+rows.slice(0,j).filter(b=>b[0]===a[0]).length+":"+i,
          x,y:y0+j*38,z:0,w,d:33,h:10,top:t,ts:17,delay:j*27,
          tone:a[i]===null?"bad":mark(a,i,j)?"sun":i===cols.length-1?"acc":""});
      });
      x+=w+5;
    });
    const W=rows.length?[link(source,{x:x0,y:y0+16,w:widths[0],d:32},{flow:go2(1.5)})]:[];
    return {B,L,W};
  }
  const mobile=r=>r.error?"":'<div class="res">'+table(r.cols.map(esc),r.rows.map(a=>a.map(v=>esc(value(v)))))+'</div>';
  const flower=cond=>"SELECT name, color, price FROM flowers\nWHERE "+cond;
  const quote=t=>"'"+t.replaceAll("'","''")+"'";
  // 기존 일곱 단계 뒤에 짧은 교정 실습을 붙여요.
  const test=S=>'select "name" from flowers -- 꽃 이름\nWHERE color = '+S.literal;
  const checked=S=>S.sent===S.literal&&S.guess>=0?run(S,test(S)):null;
  more(KEEP["select"],{init:{literal:'"하양"',sent:null,guess:-1},
    acts:{checkQuote:S=>{S.sent=S.guess<0?null:S.literal;}},
    goals:[["따옴표와 오류 읽기",0]],steps:[{
      n:"오류 고치기",k:"직접 해보기",h:"하얀 꽃은 몇 줄일까요?",
      b:'<p>명령어는 대소문자와 줄 바꿈을 바꿔도 돼요. <b>주석</b>은 -- 뒤부터 줄 끝까지예요. 먼저 줄 수를 고르고 실행해 보세요.</p>',
      c:S=>{
        const r=checked(S);
        const msg=!r?"이름은 큰따옴표로, 글자 값은 작은따옴표로 감싸요.":r.error?esc(r.error):
          S.literal.trim()!=="'하양'"?"하양을 작은따옴표로 감싸 보세요.":
          (S.guess+2===r.rows.length?"맞혔어요! ":"다시 세어 봐요. ")+"하얀 꽃은 "+r.rows.length+"줄이에요.";
        return ctl(picks("예상","guess",["2줄","3줄","4줄"],S.guess)+
          '<pre>select "name" from flowers -- 꽃 이름\nWHERE color =</pre>'+
          editor("값 고치기","literal",S.literal,1)+act("checkQuote","실행하기"))+"<p>"+msg+"</p>"+(r?mobile(r):"");
      },
      hud:S=>checked(S)?stats(checked(S)):[["예상",S.guess<0?"?":S.guess+2+"줄",1]],
      scene:S=>grid(checked(S)||run(S,"SELECT name, color FROM flowers"),"db",a=>a[1]==="하양")
    }]});
  function lesson(id,title,sub,key,steps){
    const init=()=>({step:0,v:0,w:0,pattern:"%꽃",drawNo:0,answer:-1,answers:[-1,-1,-1,-1],runs:0});
    return {id,title,sub,key,legend:SIM+" 꽃집 장부는 지어냈어요.",init,
      enter:S=>Object.assign(S,init(),{step:S.step,last:null}),
      acts:{drawGift:S=>{S.drawNo++;}},
      changed:(S,k)=>{
        if(k==="v") S.answer=S.answers[S.v];
        if(k==="answer") S.answers[S.v]=S.answer;
      },
      goals:steps.map((s,i)=>[s.h,i]).filter((_,i)=>i!==1&&i!==5),
      hud:S=>[...stats(steps[S.step].result(S)),["실행",S.runs+"회",0]],steps};
  }
  function lab(n,h,b,opts,query,tip,art="db",extra={}){
    const sql=S=>query(S.v,S), result=S=>run(S,sql(S));
    return {n,h,k:"직접 해보기",b:"<p>"+b+"</p>",result,
      scene:S=>grid(result(S),art,extra.mark),
      c:S=>{
        const r=result(S);
        const controls=typeof opts==="function"?opts(S):picks(n,"v",opts,S.v);
        const note=r.error?esc(r.error):typeof tip==="function"?tip(r.rows,S):tip;
        return ctl("<pre>"+esc(sql(S))+"</pre>"+controls)+"<p>"+note+"</p>"+mobile(r);
      },r:extra.real};
  }
  const colors=["'빨강','노랑'","'파랑','하양'","'노랑'"];
  const where=lesson("where-more","조건 더 잘 걸기","원하는 꽃을 빠짐없이 골라 봐요.","WHERE IN BETWEEN LIKE NOT AND OR",[
    lab("색 목록","목록에 있는 색을 골라요","주문서에 동그라미 친 색처럼 <b>IN</b> 안에 원하는 값을 나열해요. 하나라도 맞으면 남아요.",
      ["빨강·노랑","파랑·하양","노랑"],v=>flower("color IN ("+colors[v]+")"),
      a=>"목록의 색과 맞는 꽃이 "+a.length+"가지예요.","drawers"),
    lab("양 끝","끝에 걸친 꽃도 남을까요?","<b>BETWEEN</b>은 시작값과 끝값도 넣어요. 아래쪽 경계를 1원씩 옮겨 장미를 찾아보세요.",
      ["2999","3000","3001"],v=>flower("price BETWEEN "+(2999+v)+" AND 4000"),
      (a,S)=>"백합은 4000원이라 남아요. "+(S.v===2?"장미는 이제 빠져요.":"3000원인 장미도 남아요."),"db",{mark:a=>[3000,4000].includes(a[2])}),
    lab("이름 찾기","빈자리에 몇 글자가 올까요?","<b>LIKE</b>에서 %는 글자가 없어도, 여럿이어도 돼요. _ 하나는 꼭 한 글자예요.",
      S=>editor("무늬를 써 보세요. 예) 장_ 또는 __꽃","pattern",S.pattern,1),
      (_,S)=>flower("name LIKE "+quote(S.pattern)),a=>a.length+"가지가 맞아요. %꽃과 _꽃을 비교해 보세요.","monitor"),
    lab("공백","한 칸도 글자예요","이름표 끝에 공백이 붙었어요. 작은따옴표 안의 마지막 칸을 살펴보세요.",
      ["장미","장미 뒤 한 칸"],v=>flower(v?"name = '장미 '":"name = '장미'"),
      (_,S)=>S.v?"여기서는 끝 공백까지 비교해서 장미를 못 찾아요.":"저장된 이름과 두 글자가 같아요.","doc",{real:"끝 공백을 비교하는 방식은 자료형과 DB마다 달라요."}),
    lab("빼기","두 색만 빼고 담아요","<b>NOT</b>을 붙이면 참과 거짓이 뒤집혀요. 이 꽃 장부에는 색이 비어 있는 줄이 없어요.",
      ["IN","NOT IN"],v=>flower("color "+(v?"NOT ":"")+"IN ('하양','파랑')"),
      a=>"8가지 중 "+(8-a.length)+"가지를 빼고 "+a.length+"가지가 남아요.","drawers"),
    lab("괄호","가격 조건이 어디까지 걸릴까요?","<b>AND</b>가 OR보다 먼저예요. 빨강에도 3000원 미만 조건을 걸려면 두 색을 괄호로 묶어요.",
      ["괄호 없이","두 색 묶기"],v=>flower((v?"(color='빨강' OR color='하양')":"color='빨강' OR color='하양'")+" AND price<3000"),
      (a,S)=>a.length+"줄이에요. "+(S.v?"장미도 가격을 따져서 빠져요.":"빨강이면 가격과 상관없이 남아요."),"chip"),
    lab("조건 순서","앞뒤를 바꿔도 같은 꽃일까요?","두 조건을 AND로 이었어요. 색과 가격 중 어느 쪽을 먼저 적어도 둘 다 맞아야 해요.",
      ["색부터","가격부터"],v=>flower(v?"price<3000 AND color='하양'":"color='하양' AND price<3000"),
      a=>a.map(r=>r[0]).join(", ")+" 두 꽃이 남아요. 적은 순서대로 검사한다는 뜻은 아니에요.")
  ]);

  const order=t=>"SELECT name, color, price FROM flowers\nORDER BY "+t;
  const page=(size,v)=>"SELECT id, name FROM flowers\nORDER BY id LIMIT "+size+" OFFSET "+size*v;
  const sort=lesson("sort-page","줄 세우고 쪽 나누기","진열 순서를 정하고 다음 쪽을 펼쳐요.","ORDER BY ASC DESC LIMIT OFFSET RANDOM",[
    lab("두 기준","같은 색끼리는 어떻게 놓을까요?","꽃을 색별로 나눠 꽂듯이 <b>ORDER BY</b>에 첫 기준을 적어요. 쉼표 뒤의 기준은 앞 값이 같을 때 써요.",
      ["색 → 가격","색 → 이름"],v=>order(v?"color, name":"color, price"),
      (_,S)=>"하얀 꽃 안에서 "+(S.v?"이름순으로 백합":"낮은 가격순으로 데이지")+"부터 보여요.","drawers",{mark:a=>a[1]==="하양"}),
    lab("방향","열마다 방향을 골라요","<b>ASC</b>는 작은 값부터, <b>DESC</b>는 큰 값부터예요. 색과 가격의 방향을 따로 바꿔 보세요.",
      S=>picks("색","v",["ASC","DESC"],S.v)+picks("가격","w",["ASC","DESC"],S.w),
      (v,S)=>order("color "+(v?"DESC":"ASC")+", price "+(S.w?"DESC":"ASC")),
      a=>"맨 앞은 "+a[0][1]+" 꽃 중 "+a[0][2]+"원인 "+a[0][0]+"예요.","monitor"),
    lab("동점","동점에도 자리를 정해요","색만 보면 같은 색끼리는 동점이에요. 하나씩 다른 번호를 마지막 기준으로 넣어 보세요.",
      ["색만","번호도 ↑","번호도 ↓"],v=>"SELECT id, name, color FROM flowers\nORDER BY color"+["",", id",", id DESC"][v],
      (_,S)=>S.v?"번호까지 같을 수 없어서 순서가 정해져요.":"지금 보이는 같은 색 안의 순서는 보장되지 않아요.","db",{real:"NULL이 앞에 올지 뒤에 올지도 DB마다 달라요."}),
    lab("쪽 번호","한 쪽에 두 줄씩 봐요","<b>LIMIT</b>는 가져올 줄 수예요. <b>OFFSET</b>에는 앞쪽에서 건너뛸 줄 수를 적어요.",
      ["1쪽","2쪽","3쪽","4쪽"],v=>page(2,v),(_,S)=>"("+ (S.v+1)+" − 1) × 2 = "+S.v*2+"줄을 건너뛰어요.","doc"),
    lab("뒤쪽 비용","뒤로 갈수록 왜 느려질까요?","책을 맨 앞부터 넘기듯 순서대로 읽으면, 넘겨 버릴 줄도 지나가야 해요. 한 쪽에 세 줄씩 펼쳐 보세요.",
      ["1쪽","2쪽","3쪽"],v=>page(3,v),(a,S)=>S.v*3+"줄을 넘기고 "+a.length+"줄을 받아요. 이 모형은 정렬 전에 꽃 8줄을 읽어요.","clock"),
    lab("이어 보기","마지막 번호를 기억해요","책갈피처럼 직전에 본 마지막 번호를 적어 둬요. <b>&gt;</b>로 그 번호를 빼고 다음 두 줄을 읽어요.",
      ["2번 뒤","4번 뒤","6번 뒤"],v=>"SELECT id, name FROM flowers\nWHERE id > "+(v*2+2)+" ORDER BY id LIMIT 2",
      a=>a.at(-1)[0]+"번까지 봤어요. 번호에 색인이 있으면 다음 시작점을 빨리 찾을 수 있어요.","drawers"),
    lab("추첨","오늘의 꽃을 뽑아요","제비를 뽑듯 줄마다 <b>RANDOM()</b>으로 수를 붙여요. 그 수로 정렬한 뒤 맨 앞의 한 줄을 골라요.",
      ()=>act("drawGift","다시 뽑기"),()=>"SELECT name, price FROM flowers\nORDER BY RANDOM() LIMIT 1",
      a=>"이번 꽃은 "+a[0][0]+"예요. 다시 뽑아도 같은 꽃이 나올 수 있어요.","chip",{real:"무작위 함수 이름은 DB마다 달라요. 큰 표를 통째로 섞으면 오래 걸릴 수 있어요."})
  ]);
  const calc=lesson("calc-columns","계산해서 새 열 만들기","꽃다발 가격과 이름표를 바로 만들어요.","AS ROUND LENGTH SUBSTR UPPER LOWER WHERE",[
    lab("다발 매출","한 다발에 얼마일까요?","계산기처럼 SELECT에 식을 넣어요. 한 종류로 만든 다발 하나를 팔 때 매출은 한 송이 값에 수량을 곱한 값이에요.",
      ["2송이","5송이","10송이"],v=>"SELECT name, price, price * "+[2,5,10][v]+" AS 매출\nFROM flowers ORDER BY id",
      a=>"장미 한 다발은 "+num(a[0][2])+"원이에요. 원래 가격 열은 그대로예요.","chip"),
    lab("반올림","할인액을 어디까지 남길까요?","장미 한 송이 값의 7%를 네 사람이 똑같이 나눠 할인받아요. <b>ROUND</b>의 두 번째 수가 소수 자릿수예요.",
      ["0자리","1자리","2자리"],v=>"SELECT name, ROUND(price*0.07/4, "+v+") AS 할인\nFROM flowers WHERE id=1",
      a=>"한 사람 몫인 52.5원을 반올림하면 "+a[0][1]+"원이에요.","doc"),
    lab("나눗셈","반 송이는 어디 갔을까요?","다섯 송이를 둘로 나눠요. 여기서는 정수끼리 나누면 소수 부분을 버려요. 한쪽에 .0을 붙여 보세요.",
      ["정수끼리","소수로"],v=>"SELECT "+(v?"5.0":"5")+" / 2 AS 몫",
      a=>"몫은 "+a[0][0]+"예요. 정수 나눗셈의 결과는 DB마다 달라요.","chip"),
    lab("글자 잇기","색과 이름을 한 장에 써요","이름표 두 장을 붙이듯 <b>||</b>로 글자를 이어요. 가운데에 넣을 글자도 작은따옴표로 감싸요.",
      ["붙이기","한 칸","가운뎃점"],v=>"SELECT color || "+quote([""," ","·"][v])+" || name AS 라벨\nFROM flowers ORDER BY id",
      a=>"첫 이름표는 ‘"+a[0][0]+"’예요. 글자를 잇는 문법은 DB마다 달라요.","doc"),
    lab("잘라 보기","이름에서 두 글자만 떼요","<b>LENGTH</b>로 길이를 재요. <b>SUBSTR</b>에는 이름, 시작 자리, 가져올 글자 수를 차례로 넣어요.",
      ["첫째부터","둘째부터","셋째부터"],v=>"SELECT name, LENGTH(name) AS 길이,\nSUBSTR(name,"+(v+1)+",2) AS 조각 FROM flowers",
      "여기서는 첫 자리가 1이에요. 남은 글자가 없으면 빈 글자 ''가 나와요.","monitor"),
    lab("영문 통일","영문 꼬리표를 맞춰요","같은 꽃도 영문으로 적으면 대소문자가 섞일 수 있어요. <b>UPPER</b>와 <b>LOWER</b>를 바꿔 보세요.",
      ["대문자","소문자"],v=>"SELECT 'RoSe' AS 원본, "+(v?"LOWER":"UPPER")+"('RoSe') AS 라벨",
      a=>"RoSe가 "+a[0][1]+"로 바뀌어요. 한글에는 대소문자 구분이 없어요.","doc"),
    lab("예산 맞추기","세 송이 값을 따져 골라요","세 송이 값이 예산 이하인 꽃을 찾아요. <b>WHERE</b>에서 거를 때는 SELECT에서 붙일 이름 대신 식을 써요.",
      ["5천 원","9천 원","1만 원"],v=>"SELECT name, price*3 AS 합계 FROM flowers\nWHERE price*3 <= "+[5000,9000,10000][v],
      a=>"예산에 맞는 꽃은 "+a.length+"가지예요. 두 곳의 수량이 같은지 확인해요.","db")
  ]);

  const cast="CAST(code AS INTEGER)";
  const types=lesson("types","값의 종류","예약 장부 gifts에서 번호와 날짜를 읽어요.","자료형 CAST INTEGER REAL DATE JULIANDAY TRUE FALSE",[
    lab("줄 세우기","10이 9보다 앞에 올까요?","사전처럼 글자를 비교할 때는 첫 글자부터 봐요. 예약 번호 code를 글자 그대로 둘 때와 숫자로 읽을 때를 견줘요.",
      ["글자로","숫자로"],v=>"SELECT code FROM gifts\nORDER BY "+(v?cast:"code"),
      (_,S)=>S.v?"숫자 9는 10보다 작아요.":"‘10’의 첫 글자 ‘1’이 ‘9’보다 앞서요.","drawers",{mark:a=>["9","10"].includes(a[0])}),
    lab("종류 바꾸기","번호에 1을 더하려면?","<b>CAST</b>는 값의 종류를 바꿔요. 숫자처럼 생긴 글자를 INTEGER로 바꾼 뒤 1을 더해 보세요.",
      ["글자 잇기","정수로 더하기"],v=>"SELECT code, "+(v?cast+" + 1":"code || '1'")+" AS 다음\nFROM gifts ORDER BY id",
      a=>"‘9’에서 출발해 "+a[0][1]+"이 됐어요. 원래 code는 글자예요.","chip"),
    lab("작은 오차","0.1에 0.2를 더하면?","눈금 사이의 길이를 어림하듯, 이 해석기는 일부 소수를 가까운 <b>이진수</b>로 담아요. 끝자리를 보세요.",
      ["계산 그대로","한 자리 반올림"],v=>"SELECT "+(v?"ROUND(0.1+0.2,1)":"0.1+0.2")+" AS 합",
      a=>"표시된 합은 "+a[0][0]+"예요. 작은 오차 때문에 같은지 비교할 때 주의해야 해요.","chip"),
    lab("원 단위","돈은 작은 단위로 세요","천 원을 한 단위로 쓰면 100원은 0.1이에요. 100원과 200원을 더해 300원인지 확인해 봐요.",
      ["천 원 단위","원 단위"],v=>"SELECT "+(v?"100+200=300":"0.1+0.2=0.3")+" AS 같음",
      a=>a[0][0]?"1은 참이에요. 원 단위 정수로 더하면 여기서 오차가 없어요.":"0은 거짓이에요. 소수 계산의 작은 차이 때문이에요.","safe"),
    lab("날짜 순서","달력 순서로 줄을 세워요","예약일 due는 <b>2026-03-05</b>처럼 연, 월, 일 순서로 적었어요. 월과 일을 두 자리로 맞추면 글자순이 날짜순이에요.",
      ["오래된 순","최신 순"],v=>"SELECT id, due FROM gifts\nORDER BY due "+(v?"DESC":"ASC"),
      a=>"첫 날짜는 "+a[0][1]+"예요. 3월을 03으로 적어야 10월보다 앞서요.","clock"),
    lab("날짜 차이","예약일까지 며칠일까요?","<b>JULIANDAY</b>는 날짜를 일 단위 수로 바꿔요. 예약일에서 기준일을 빼면 지난 날짜는 음수가 돼요.",
      ["2월 28일","3월 5일"],v=>"SELECT due, JULIANDAY(due) -\nJULIANDAY('2026-"+(v?"03-05":"02-28")+"') AS 차이\nFROM gifts ORDER BY due",
      a=>"가장 늦은 예약까지 "+a.at(-1)[1]+"일이에요. 날짜 계산 문법은 DB마다 달라요.","clock"),
    lab("결제 표시","결제한 예약만 볼까요?","체크 표시처럼 두 상태를 담아요. 이 장부의 paid는 결제했으면 <b>TRUE</b>(1), 아직이면 <b>FALSE</b>(0)예요.",
      ["결제","미결제"],v=>"SELECT id, due, paid FROM gifts\nWHERE paid = "+(v?"FALSE":"TRUE"),
      a=>a.length+"건이에요. 참과 거짓을 저장하는 방식은 DB마다 달라요.","db")
  ]);
  const truth=["TRUE AND NULL","FALSE AND NULL","TRUE OR NULL","FALSE OR NULL"];
  const labels=["참 AND ?","거짓 AND ?","참 OR ?","거짓 OR ?"];
  function truthTable(){
    const result=S=>run(S,"SELECT "+truth.map((t,i)=>t+' AS "'+labels[i]+'"').join(", "));
    const shown=S=>{
      const r=result(S);
      return {...r,rows:[r.rows[0].map((v,i)=>S.answers[i]<0?"?":v)]};
    };
    return {n:"참거짓 표",h:"모름이 섞이면 어떻게 될까요?",k:"직접 해보기",result,
      b:"<p>?는 <b>NULL</b>이에요. AND는 하나만 거짓이어도 거짓이고 OR는 하나만 참이어도 참이에요. 네 칸을 채워 보세요.</p>",
      scene:S=>grid(shown(S),"chip",(_,i)=>i===S.v),
      c:S=>{
        const row=result(S).rows[0], ok=i=>S.answers[i]===(row[i]??2);
        const choices=labels.map((t,i)=>t+(S.answers[i]<0?"":ok(i)?" ✓":" ✗"));
        return ctl("<pre>SELECT "+truth[S.v]+"</pre>"+picks("식","v",choices,S.v)+
          picks("답","answer",["거짓","참","모름"],S.answer))+
          "<p>"+(S.answer<0?"답을 고르면 결과가 보여요.":ok(S.v)?"맞아요!":"다시 생각해 봐요.")+
          " 0은 거짓, 1은 참, NULL은 모름이에요.</p>"+mobile(shown(S));
      }};
  }
  const empty=lesson("empty-value","비어 있는 칸","배송비를 아직 모를 때와 무료일 때를 구별해요.","NULL IS NOT COALESCE AVG NOT IN",[
    lab("빈칸 구분","무료와 미정은 달라요","예약 장부에서 배송비 fee가 0이면 무료예요. <b>NULL</b>은 값이 없다는 표시예요. 메모 note의 빈 글자도 살펴봐요.",
      ["전체","무료","빈 글자"],v=>"SELECT id, fee, note FROM gifts"+[""," WHERE fee=0"," WHERE note=''"][v],
      "1번은 무료이고 메모는 빈 글자 ''예요. 2번의 두 칸은 아직 몰라요.","drawers"),
    lab("등호","같다고 물을 수 있을까요?","모르는 값과 견주면 대답도 모름이에요. <b>WHERE</b>는 참인 줄만 남겨요. 같지 않다고 물어도 될까요?",
      ["= NULL","&lt;&gt; NULL"],v=>"SELECT id, fee FROM gifts\nWHERE fee "+(v?"<>":"=")+" NULL",
      "어느 쪽도 참이 되는 줄이 없어요. 0줄이라고 해서 배송비가 다 정해졌다는 뜻은 아니에요.","db"),
    lab("빈칸 찾기","값이 있는지부터 물어요","<b>IS NULL</b>은 값이 없는지, <b>IS NOT NULL</b>은 값이 있는지 확인해요.",
      ["미정","확정"],v=>"SELECT id, fee FROM gifts\nWHERE fee IS "+(v?"NOT ":"")+"NULL",
      (a,S)=>a.length+"건이에요. "+(S.v?"0원도 정해진 값이에요.":"배송비를 물어볼 예약이에요."),"monitor"),
    truthTable(),
    lab("대신 쓰기","미정인 배송비만 채워요","<b>COALESCE</b>는 왼쪽부터 보다가 NULL이 아닌 첫 값을 골라요. 견적에 쓸 임시 배송비를 바꿔 보세요.",
      ["0원","1500원","3000원"],v=>"SELECT id, fee, COALESCE(fee,"+v*1500+") AS 견적\nFROM gifts ORDER BY id",
      a=>"2번 견적은 "+a[1][2]+"원이에요. 원래 0원이던 1번은 바뀌지 않아요.","doc",{mark:(a,i)=>a[1]===null&&i===2}),
    lab("평균","몇 건으로 나눌까요?","<b>AVG</b>는 NULL을 빼고 평균을 내요. 미정인 한 건을 무료로 보면 나누는 수가 달라져요.",
      ["미정 제외","0원으로"],v=>"SELECT "+(v?"AVG(COALESCE(fee,0))":"AVG(fee)")+" AS 평균,\nCOUNT("+(v?"*":"fee")+") AS 건수 FROM gifts",
      a=>"4500원 ÷ "+a[0][1]+"건 = "+a[0][0]+"원이에요. 미정과 무료를 구별해요.","chip"),
    lab("제외 목록","목록에 모름이 끼었어요","1번을 뺀 예약을 찾으려고 <b>NOT IN</b>을 썼어요. 제외 목록에 NULL도 넣어 보세요.",
      ["1만","1과 NULL"],v=>"SELECT id, due FROM gifts\nWHERE id NOT IN ("+(v?"1, NULL":"1")+")",
      (_,S)=>S.v?"1번은 거짓이고 나머지는 모름이라 한 줄도 안 남아요.":"1번이 아닌 세 건은 조건이 참이에요.","drawers")
  ]);
  return [where,sort,calc,types,empty];
})();
