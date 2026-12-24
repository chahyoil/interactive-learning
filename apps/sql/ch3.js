"use strict";
// 장부 앞면에 열 이름과 실제 값을 새겨요.
SIZE.sql3Book=[200,36,150];
ART.sql3Book=(w,d,h,o)=>{
  const rows=[o.head,...o.data], rh=h/rows.length, cw=w/o.head.length;
  let art=cube(0,0,0,w,d,h,MAT[o.m]);
  for(let i=0;i<3;i++) art+=disc(12+i*12,d/2,h,3,"#fff");
  rows.forEach((row,i)=>row.forEach((v,j)=>{
    const z=h-(i+1)*rh, t=String(v??"NULL");
    if(i) art+=onF(j*cw+1,z+1,cw-2,rh-2,d,o.hot[i-1]?"#ffe5a0":i%2?"#fff":"#e6edf6");
    art+=word(t,"F",(j+.5)*cw,d,z+rh/2,Math.min(18,rh*.65,(cw-6)*17/Math.max(1,textW(t,17))),i?v==null?"#8a5261":"#203452":"#fff");
  }));
  return art;
};

const [CREATETBL,INSERTROW,UPDEL,FKEYS,NORMAL,ERD]=(()=>{
  const tableOf=(cols,rows)=>({cols:cols.split(" "),rows});
  const shop={
    flowers:tableOf("id name color price",[[1,"장미","빨강",3000],[2,"튤립","노랑",2500],[3,"백합","하양",4000],[4,"해바라기","노랑",3500],[5,"안개꽃","하양",1500],[6,"수국","파랑",6000],[7,"카네이션","빨강",2000],[8,"데이지","하양",1200]]),
    customers:tableOf("id name town",[[1,"가람","언덕길"],[2,"나래","강변"],[3,"다온","시장통"],[4,"라희","언덕길"],[5,"마루","강변"],[6,"바다","시장통"]]),
    orders:tableOf("id customer_id flower_id qty day",[[1,1,1,3,"월"],[2,2,2,5,"월"],[3,1,3,1,"화"],[4,3,5,4,"화"],[5,4,1,2,"수"],[6,2,4,2,"수"],[7,1,6,1,"목"],[8,5,2,3,"목"],[9,3,1,5,"금"],[10,1,8,12,"금"],[11,4,3,2,"토"],[12,2,1,1,"토"]])
  };
  const lab=(n,h,b,view,setup,options,note,r="",extra={})=>({n,h,b:"<p>"+b+"</p>",view,setup,options:Object.entries(options),note,r,...extra});
  const value=(f,S)=>typeof f==="function"?f(S):f;
  const current=S=>S.specs[S.step];
  function fresh(S,i=-1){
    const t=current(S);
    Object.assign(S,{choice:i,sql:t.options[Math.max(0,i)][1],db:SQLX.db(shop,33),runs:0,res:null,custom:false});
    for(const sql of value(t.setup,S)){
      const a=S.db.run(sql);
      if(a.error) throw Error(sql+" "+a.error);
    }
    S.before=S.db.tables;
  }
  function run(S){
    if(S.sql!==current(S).options[Math.max(0,S.choice)][1]) S.custom=true;
    S.before=S.db.tables;
    S.res=S.db.run(S.sql);
    S.runs++;
    S.last=S.sql;
    if(S.choice<0&&!S.custom) S.choice=0;
  }
  function display(S){
    const t=current(S), a=S.res;
    if(a?.cols.length&&(!t.diagram||S.custom)) return [["조회 결과",a]];
    if(S.custom&&a&&!a.error){
      const diff=Object.keys(S.db.tables).filter(n=>JSON.stringify(S.before[n])!==JSON.stringify(S.db.tables[n]));
      if(diff.length) return diff.slice(0,3).map(n=>[n,S.db.tables[n]]);
    }
    const names=value(t.view,S).split(" ");
    return names.filter(n=>Object.hasOwn(S.db.tables,n)).map(n=>[n,S.db.tables[n]]);
  }
  function scene(S){
    const t=current(S), a=S.res, bad=!!a?.error, B=[],L=[],W=[];
    const books=display(S), single=books.length<2;
    if(single){
      const tool=part(bad?"breaker":t.tool||"db","source",-200,65,{st:bad?"bad":"ok",m:bad?"bad":"violet"});
      B.push(tool);
      L.push(under(tool,bad?"실행 막힘":a?.cols.length?"조회":a?S.last.trim().split(/\s/)[0].slice(0,10).toUpperCase():"연습 장부"));
    }
    if(!books.length){
      const pad=part("pad","space",80,-35,{w:240,d:130});
      B.push(pad); L.push(above(pad,"표가 없어요",{dy:-60}));
    }
    books.forEach(([name,{cols,rows}],j)=>{
      const count=books.length, k=j-(count-1)/2, limit=single||count===2?8:5;
      const shown=rows.slice(0,limit), head=cols.slice(0,6);
      const hot=shown.map((r,i)=>!!a?.changed&&!/^\s*DELETE/i.test(S.last)&&JSON.stringify(S.before[name]?.rows[i])!==JSON.stringify(r));
      const w=single?Math.min(420,Math.max(205,head.length*84)):count===2?258:186;
      const block=part("sql3Book","book"+name,single?86:k*(w+112),single?-35:-k*100,{
        w,h:34*(1+Math.max(1,shown.length)),head,data:shown.map(r=>r.slice(0,6)),hot,
        m:bad?"bad":["acc","teal","navy"][j]});
      B.push(block);
      const caption=name+" · "+rows.length+"줄"+(rows.length>limit||cols.length>6?" (일부)":"");
      L.push(above(block,caption,{dy:-(w+block.d)/4-22}));
      if(B.length>1){
        const prev=B.at(-2);
        const missing=!single&&(!value(t.view,S).split(" ").every(n=>Object.hasOwn(S.db.tables,n))||S.custom);
        const ends=!single&&!missing&&t.ends&&value(t.ends,S)[j-1];
        if(!missing) W.push(link(prev,block,{tone:bad?"bad":t.ends&&!ends&&!single?"mute":"acc solid thick",flow:single&&a&&!bad?go2():null}));
        if(ends){
          [prev,block].forEach((b,u)=>{
            const sign=u?-1:1, x=b.x+b.w/2+sign*(b.w/2+10),y=b.y+b.d/2;
            const offsets=ends[u]==="N"?[-15,0,15]:[0];
            for(const off of offsets) W.push({p:[[x,y+off,2],[x+sign*32,y,2]],tone:"acc solid thick"});
            if(ends[u]==="1") W.push({p:[[x+sign*9,y-12,2],[x+sign*9,y+12,2]],tone:"acc solid thick"});
          });
        }
      }
    });
    return {B,L,W};
  }
  function controls(S){
    const t=current(S), a=S.res;
    const buttons=picks("새 장부로 실행","choice",t.options.map(x=>x[0]),S.sql===S.last?S.choice:-1);
    const input=editor("SQL 한 문장","sql",S.sql,t.lines||2);
    const bar='<div class="duo">'+act("run","이어서 실행")+act("reset","처음으로",1)+'</div>';
    let msg="보기를 누르거나 SQL을 고쳐 실행해 보세요.";
    if(a){
      if(S.sql!==S.last) msg="고친 문장을 실행하면 그림과 결과가 바뀌어요.";
      else if(a.error) msg='<span class="sqlerr">'+esc((!S.custom&&value(t.reason,S))||a.error)+'</span>';
      else if(S.custom||S.runs>1) msg=a.cols.length?"조회 결과가 "+a.rows.length+"줄이에요.":"실행했어요. 바뀐 줄은 "+a.changed+"줄이에요.";
      else msg=value(t.note,S);
    }
    return ctl(buttons+GAP+input+bar)+"<p>"+msg+"</p>";
  }
  function lesson(id,title,sub,key,specs){
    const init=()=>{const S={step:0,specs};fresh(S);return S;};
    return {id,title,sub,key,legend:SIM,init,enter:S=>fresh(S),acts:{run,reset:S=>fresh(S)},
      changed(S,k){if(k==="choice"){fresh(S,S.choice);run(S);}},
      goals:[0,2,4,6].map(i=>[specs[i].h,i]),
      hud:S=>[["실행",S.runs+"회"],["읽은 줄",S.res?.read??0],S.res?.cols.length?["결과",S.res.rows.length+"줄",1]:["바뀐 줄",S.res?.changed??0,1]],
      steps:specs.map(({n,h,b,r})=>({n,h,b,r,k:"직접 해보기",scene,c:controls}))};
  }
  const create="CREATE TABLE 묘목(번호 INTEGER PRIMARY KEY, 이름 TEXT)";
  const seed="INSERT INTO 묘목 VALUES(1,'장미')";
  const stock="CREATE TABLE 재고(번호 INTEGER PRIMARY KEY, 꽃 TEXT NOT NULL, 수량 INT DEFAULT 1, 메모 TEXT)";
  const first="INSERT INTO 재고(번호,꽃) VALUES(1,'장미')";
  const changed=S=>S.res.changed+"줄을 바꿨어요.";
  const parent=["CREATE TABLE 손님(번호 INT PRIMARY KEY, 이름 TEXT)","INSERT INTO 손님 SELECT id,name FROM customers WHERE id<=2"];
  const child="CREATE TABLE 주문(손님번호 INT REFERENCES 손님(번호), 수량 INT CHECK(수량>0))";
  const order="INSERT INTO 주문 VALUES(1,3)";
  const pair={ends:["1N"]};
  const flat=["CREATE TABLE 통합(주문번호 INT PRIMARY KEY, 손님번호 INT NOT NULL, 이름 TEXT, 꽃 TEXT)",
    "INSERT INTO 통합 SELECT o.id,c.id,c.name,f.name FROM orders o JOIN customers c ON c.id=o.customer_id JOIN flowers f ON f.id=o.flower_id WHERE o.id<=3"];
  const split=[...flat,"CREATE TABLE 주문(주문번호 INT, 손님번호 INT, 꽃 TEXT)","INSERT INTO 주문 SELECT 주문번호,손님번호,꽃 FROM 통합"];
  const bouquet=["CREATE TABLE 다발(번호 INT PRIMARY KEY, 이름 TEXT)","INSERT INTO 다발 VALUES(1,'봄'),(2,'축하')",
    "CREATE TABLE 꽃(번호 INT PRIMARY KEY, 이름 TEXT)","INSERT INTO 꽃 SELECT id,name FROM flowers WHERE id<=3"];
  const bridge="CREATE TABLE 구성(다발 INT REFERENCES 다발(번호), 꽃 INT REFERENCES 꽃(번호), 수량 INT, PRIMARY KEY(다발,꽃))";
  const filled=[...bouquet,bridge,"INSERT INTO 구성 VALUES(1,1,3),(1,2,2),(2,1,4)"];
  const chain={ends:["1N","N1"]};
  const makeCard="CREATE TABLE 카드(주인 INT PRIMARY KEY REFERENCES 손님(번호), 코드 TEXT)";
  const policy=["RESTRICT","CASCADE","SET NULL"];
  const hide="UPDATE flowers SET 숨김=1 WHERE id=1";
  return [
    lesson("create-table","표 만들기","꽃집에 새 장부를 펼쳐요.","CREATE TABLE INTEGER TEXT PRIMARY KEY DEFAULT NOT NULL ALTER DROP",[
      lab("빈 표","먼저 칸 이름을 정해요","새 공책 첫 줄에 제목을 쓰듯 <b>CREATE TABLE</b>로 표를 만들어요. 괄호 안에 열 이름과 종류를 짝지어 적어요.","묘목",[],
        {"두 칸":"CREATE TABLE 묘목(번호 INT, 이름 TEXT)","세 칸":"CREATE TABLE 묘목(번호 INT, 이름 TEXT, 값 INT)"},
        S=>"열은 "+S.db.tables.묘목.cols.length+"개예요. 꽃을 넣기 전이라 줄은 없어요."),
      lab("열의 종류","값을 더할 칸은 어디일까요?","한 송이 값은 계산할 정수예요. 앞자리 0을 살릴 상품 코드는 글자로 두세요. <b>INTEGER</b>와 TEXT를 골라 봐요.","묘목",[],
        {"가격":"CREATE TABLE 묘목(이름 TEXT, 가격 INTEGER)","상품 코드":"CREATE TABLE 묘목(이름 TEXT, 코드 TEXT)"},
        S=>S.choice?"‘007’처럼 생긴 코드도 글자로 다뤄요.":"원 단위 가격은 정수로 적으면 더하기 편해요.","이 해석기는 열 종류를 엄격하게 검사하지 않아요. 종류가 다른 값을 받는 방식은 DB마다 달라요."),
      lab("줄 이름표","꽃 이름이 같아도 구별해요","번호에 <b>PRIMARY KEY</b>라는 약속을 걸었어요. 기본 키는 각 줄을 가리키는 이름표라서 값이 겹치면 안 돼요.","묘목",[create,seed],
        {"같은 번호":"INSERT INTO 묘목 VALUES(1,'수국')","같은 이름":"INSERT INTO 묘목 VALUES(2,'장미')"},
        "장미가 두 줄이어도 번호로 구별할 수 있어요."),
      lab("자동 번호","번호 칸은 맡겨 보세요","번호를 <b>INTEGER PRIMARY KEY</b>로 뒀어요. 이름만 적고 이어서 한 번 더 넣어 보세요.","묘목",[create,seed],
        {"수국":"INSERT INTO 묘목(이름) VALUES('수국')","백합":"INSERT INTO 묘목(이름) VALUES('백합')"},
        S=>"새 줄의 번호는 "+S.db.tables.묘목.rows.at(-1)[0]+"번이에요.","여기서는 가장 큰 번호 다음 값을 붙여요. 자동 번호를 켜는 문법은 DB마다 달라요.",{tool:"drawers"}),
      lab("빈칸 약속","빼도 되는 칸을 정해요","수량에는 <b>DEFAULT 1</b>, 꽃에는 <b>NOT NULL</b>을 걸었어요. 열을 빼는 것과 NULL을 적는 것을 견줘요.","재고",[stock],
        {"수량 생략":first,"수량 비움":"INSERT INTO 재고(꽃,수량) VALUES('장미',NULL)","꽃 비움":"INSERT INTO 재고(꽃) VALUES(NULL)"},
        S=>S.choice?"NULL을 직접 쓰면 기본값이 들어가지 않아요.":"수량은 기본값 1, 기본값이 없는 메모는 NULL이에요."),
      lab("열 손보기","칸을 늘리고 이름도 고쳐요","<b>ALTER TABLE</b>로 장부 틀을 바꿔요. ADD로 열을 더하거나 RENAME COLUMN으로 이름을 바꿔 보세요.","묘목",[create,seed],
        {"색 추가":"ALTER TABLE 묘목 ADD 색 TEXT","이름 변경":"ALTER TABLE 묘목 RENAME COLUMN 이름 TO 꽃명"},
        S=>S.choice?"열 이름이 바뀌어도 장미는 그대로예요.":"기존 줄의 색은 아직 몰라서 NULL이에요.", "",{tool:"laptop"}),
      lab("표 없애기","줄만 지울까요, 표도 없앨까요?","DELETE는 줄을, <b>DROP TABLE</b>은 표를 지워요.","묘목",[create,seed],
        {"줄만":"DELETE FROM 묘목","표까지":"DROP TABLE 묘목"},
        S=>S.choice?"열 이름도 사라졌어요.":"빈 표에 다시 넣을 수 있어요.","표를 지우기 전에 백업을 확인해요.")
    ]),
    lesson("insert","줄 넣기","새로 들어온 꽃을 재고에 적어요.","INSERT INTO VALUES SELECT ON CONFLICT 기본값",[
      lab("한 줄","첫 꽃을 장부에 올려요","접수증 한 장을 옮겨 적듯 <b>INSERT INTO</b> 뒤에 표와 열을 쓰고 VALUES 뒤에 값을 적어요.","재고",[stock],
        {"장미":first,"수국":"INSERT INTO 재고(꽃,수량) VALUES('수국',4)"},
        "괄호 한 쌍에 한 줄의 값이 들어가요. 꽃 이름은 작은따옴표로 감싸요.", "",{tool:"doc"}),
      lab("열 순서","열과 값을 짝지어요","상자에 붙은 이름표를 따라가듯 열 목록을 읽어요. 꽃과 메모의 순서를 뒤집을 때 값도 함께 옮겨 보세요.","재고",[stock],
        {"꽃 먼저":"INSERT INTO 재고(꽃,메모) VALUES('장미','예약')","열만 반대로":"INSERT INTO 재고(메모,꽃) VALUES('장미','예약')","둘 다":"INSERT INTO 재고(메모,꽃) VALUES('예약','장미')"},
        S=>S.choice===1?"꽃 칸에 예약이 들어갔어요. 둘 다 글자라서 실수를 놓치기 쉬워요.":"꽃은 장미, 메모는 예약이에요. 열 이름을 쓰면 표의 원래 순서와 달라도 돼요."),
      lab("묶어 넣기","괄호가 몇 쌍인지 세어 봐요","배송 한 번에 여러 꽃이 왔어요. <b>VALUES</b> 뒤에 줄마다 괄호를 닫고 쉼표로 이어요.","재고",[stock,first],
        {"두 종류":"INSERT INTO 재고(꽃) VALUES('수국'),('백합')","세 종류":"INSERT INTO 재고(꽃) VALUES('수국'),('백합'),('튤립')"},
        S=>"기존 1줄에 "+S.res.changed+"줄을 더해 "+S.db.tables.재고.rows.length+"줄이에요.","",{tool:"pack"}),
      lab("빠진 열","수량과 메모를 빼 볼까요?","재고의 수량은 기본값이 1이고 메모에는 기본값이 없어요. 꽃만 넣은 뒤 0송이로 넣을 때와 견줘요.","재고",[stock],
        {"꽃만":first,"0송이":"INSERT INTO 재고(꽃,수량) VALUES('장미',0)"},
        S=>S.choice?"0은 직접 적은 수량이에요. 메모만 NULL이에요.":"수량은 1로 채우고 메모는 NULL로 남겨요."),
      lab("겹친 번호","한 줄만 잘못돼도 막힐까요?","이미 1번 장미가 있어요. 두 줄을 한 문장으로 넣되 뒤쪽 번호만 바꿔 보세요.","재고",[stock,first],
        {"2번과 1번":"INSERT INTO 재고(번호,꽃) VALUES(2,'수국'),(1,'백합')","2번과 3번":"INSERT INTO 재고(번호,꽃) VALUES(2,'수국'),(3,'백합')"},
        "두 번호가 모두 새 번호라 두 줄이 함께 들어갔어요.","이 연습에서는 한 문장이 막히면 그 문장에서 먼저 넣던 줄도 남지 않아요."),
      lab("골라 넣기","꽃 목록에서 바로 가져와요","꽃값이 일정 금액 아래인 이름만 고르세요. <b>INSERT … SELECT</b>는 조회한 줄을 새 표에 넣어요.","flowers 재고",[stock],
        {"2천 원 미만":"INSERT INTO 재고(꽃) SELECT name FROM flowers WHERE price < 2000","3천 원 미만":"INSERT INTO 재고(꽃) SELECT name FROM flowers WHERE price < 3000"},
        S=>"이름 "+S.res.changed+"개를 복사했어요. 원래 꽃 목록도 그대로예요."),
      lab("있으면 수정","다시 온 꽃은 수량을 더해요","<b>ON CONFLICT</b>로 번호가 겹칠 때 할 일을 정해요.","재고",[stock,first],
        {"기존 장미":"INSERT INTO 재고(번호,꽃) VALUES(1,'장미') ON CONFLICT(번호) DO UPDATE SET 수량=수량+1","새 수국":"INSERT INTO 재고(번호,꽃) VALUES(2,'수국') ON CONFLICT(번호) DO UPDATE SET 수량=수량+1"},
        "새 번호는 1송이, 기존 번호는 1송이 추가예요.","이 문법은 DB마다 달라요.",{lines:3})
    ]),
    lesson("update-delete","고치고 지우기","한 송이 값만 바꾸려다 가게 전체를 바꾸지 않도록 연습해요.","UPDATE SET WHERE DELETE 숨김",[
      lab("값 바꾸기","바꿀 칸과 줄을 따로 써요","가격표를 떼고 새로 붙여요. <b>UPDATE</b> 뒤에 표, SET 뒤에 새 값, WHERE 뒤에 대상 줄을 써요.","flowers",[],
        {"장미":"UPDATE flowers SET price=3200 WHERE id=1","수국":"UPDATE flowers SET price=5500 WHERE id=6"},changed),
      lab("조건 빠짐","천 원 행사는 어느 꽃만 할까요?","진열대 한 칸만 할인하려고 해요. <b>WHERE</b>를 지웠을 때 몇 줄이나 바뀔지 먼저 짐작해 보세요.","flowers",[],
        {"데이지만":"UPDATE flowers SET price=1000 WHERE id=8","조건 없이":"UPDATE flowers SET price=1000"},
        S=>changed(S)+(S.choice?" 조건이 없어 전부 대상이에요.":" 8번만 골랐어요.")),
      lab("미리 보기","같은 조건으로 먼저 찾아요","하얀 꽃만 할인할 거예요. <b>SELECT</b>로 이름을 확인하고 같은 조건의 UPDATE를 실행해 보세요.","flowers",[],
        {"먼저 조회":"SELECT name,price FROM flowers WHERE color='하양'","가격 수정":"UPDATE flowers SET price=1100 WHERE color='하양'"},
        S=>S.choice?changed(S):"조회한 "+S.res.rows.length+"줄이 수정 대상이에요. 아직 값은 그대로예요.","실제 장부에서는 조회와 수정 사이에 다른 사람이 값을 바꿀 수도 있어요.",{tool:"laptop"}),
      lab("비율 계산","지금 값에서 10%를 올려요","같은 액수를 더하면 싼 꽃일수록 더 많이 오른 셈이에요. 원래 가격에 1.1을 곱하고 원 단위로 반올림해요.","flowers",[],
        {"장미만":"UPDATE flowers SET price=ROUND(price*1.1) WHERE id=1","전부":"UPDATE flowers SET price=ROUND(price*1.1)"},
        S=>"장미는 "+num(S.before.flowers.rows[0][3])+"원에서 "+num(S.db.tables.flowers.rows[0][3])+"원이 됐어요."),
      lab("줄 지우기","판매를 마친 꽃을 빼요","<b>DELETE FROM</b>은 조건에 맞는 줄을 통째로 지워요. 꽃 목록만 따로 연습해요.","flowers",[],
        {"튤립":"DELETE FROM flowers WHERE id=2","노란 꽃":"DELETE FROM flowers WHERE color='노랑'"},
        S=>S.res.changed+"줄을 지워 "+S.db.tables.flowers.rows.length+"줄 남았어요. 열은 그대로예요.","",{tool:"drawers"}),
      lab("숨김 표시","나중에 다시 팔 수도 있어요","<b>숨김</b> 열을 0으로 채웠어요. 장미만 1로 바꿔요. 진열 확인 예제는 장미를 숨긴 상태에서 시작해요.","flowers",S=>["ALTER TABLE flowers ADD 숨김 INT DEFAULT 0",...(S.choice===1?[hide]:[])],
        {"장미 숨기기":hide,"진열 확인":"SELECT name,price FROM flowers WHERE 숨김=0"},
        S=>S.choice?"숨김이 0인 꽃만 보여요.":"장미 줄은 남아 있어요. 0으로 고치면 다시 보여요."),
      lab("결과 읽기","0줄도 실행 결과예요","영수증처럼 <b>바뀐 줄 수</b>를 확인해요. 번호를 잘못 적으면 문법이 맞아도 대상이 없을 수 있어요.","flowers",[],
        {"9번":"UPDATE flowers SET price=2000 WHERE id=9","3번":"UPDATE flowers SET price=2000 WHERE id=3"},
        S=>S.res.changed?changed(S):"9번이 없어서 0줄이에요. 조건부터 확인해요.","여기서는 같은 값을 다시 써도 조건에 맞으면 세요. DB에 따라 실제 값이 달라진 줄만 세기도 해요.")
    ]),
    lesson("foreign-key","표 사이의 약속","주문에 적힌 손님 번호가 진짜인지 확인해요.","FOREIGN KEY REFERENCES CASCADE RESTRICT SET NULL UNIQUE CHECK",[
      lab("외래 키","주문에서 손님을 가리켜요","택배 송장에 받는 사람 번호를 적듯 주문에 손님 번호를 적어요. <b>외래 키</b>가 어느 표의 어느 열을 볼지 정해요.","손님 주문",parent,
        {"열 옆에":child,"따로 쓰기":"CREATE TABLE 주문(손님번호 INT, 수량 INT, FOREIGN KEY(손님번호) REFERENCES 손님(번호))"},
        "두 방식 모두 손님번호가 손님 표의 번호를 가리켜요.","",{...pair,lines:3}),
      lab("없는 손님","손님 명단과 맞춰 봐요","이번 명단에는 1번과 2번만 있어요. 꽃 세 송이를 주문한 사람의 번호를 바꿔 보세요.","손님 주문",[...parent,child],
        {"9번 손님":"INSERT INTO 주문 VALUES(9,3)","1번 손님":order},
        "명단에 있는 번호라 주문이 들어갔어요.","",pair),
      lab("탈퇴 처리","손님이 떠나면 주문은요?","주문을 둔 손님을 지워요. <b>ON DELETE</b> 뒤에 RESTRICT, CASCADE, SET NULL을 각각 붙인 장부를 견줘요.","손님 주문",
        S=>[...parent,child.replace("번호),","번호) ON DELETE "+policy[Math.max(0,S.choice)]+","),order],
        Object.fromEntries(["막기","함께 삭제","번호 비우기"].map((v,i)=>[v,"DELETE FROM 손님 WHERE 번호=1\n-- "+policy[i]])),
        S=>S.choice===1?"연결된 주문도 지워졌어요. 위 숫자는 직접 지운 손님 줄만 세요.":"주문은 남고 손님 번호만 NULL이 됐어요.","번호를 비우려면 그 열이 NULL을 받아야 해요.",{...pair,reason:S=>S.res.error.includes("외래")?"1번의 주문이 남아서 손님을 지울 수 없어요.":null}),
      lab("겹침 금지","회원 코드도 겹치지 않게 해요","번호는 달라도 같은 할인 코드를 나눠 주면 곤란해요. 코드 열에 <b>UNIQUE</b>를 걸었어요.","회원",["CREATE TABLE 회원(번호 INT PRIMARY KEY, 코드 TEXT UNIQUE)","INSERT INTO 회원 VALUES(1,'A')"],
        {"같은 코드":"INSERT INTO 회원 VALUES(2,'A')","다른 코드":"INSERT INTO 회원 VALUES(2,'B')"},
        "번호도 코드도 겹치지 않아 들어갔어요.","기본 키는 표마다 하나지만 UNIQUE는 여러 곳에 걸 수 있어요."),
      lab("수량 검사","0송이 주문을 막아요","수량에 <b>CHECK(수량 &gt; 0)</b>을 걸었어요. 손님 번호는 두고 수량만 바꿔요.","손님 주문",[...parent,child],
        {"0송이":"INSERT INTO 주문 VALUES(1,0)","3송이":order},
        "3은 0보다 커서 조건을 통과했어요.","CHECK만으로는 NULL도 통과할 수 있어요. 수량이 꼭 필요하면 NOT NULL도 붙여요.",{...pair,reason:S=>S.res.error.includes("CHECK")?"수량은 0보다 커야 해요. 1 이상으로 바꿔 보세요.":null}),
      lab("어디서 검사","직원도 같은 문으로 올까요?","앱 화면에서만 수량을 검사하면 파일로 들어온 주문은 놓칠 수 있어요. 같은 0송이를 두 장부에 바로 넣어 봐요.","주문",
        S=>[...parent,S.choice===1?child:child.replace(" CHECK(수량>0)","")],
        {"앱에서만":"INSERT INTO 주문 VALUES(1,0)","DB도 검사":"INSERT INTO 주문 VALUES(1,0) -- DB"},
        "화면을 거치지 않아 0송이가 들어왔어요.","앱에서는 입력할 때 바로 알려 주고, DB에서는 다른 경로로 들어오는 값도 검사해요.",{tool:"laptop",reason:S=>S.res.error.includes("CHECK")?"DB가 0송이를 막았어요. 양수만 받아요.":null}),
      lab("검사 횟수","약속을 지키는 데도 일이 들어요","주문 한 줄마다 외래 키와 수량 조건을 한 번씩 확인한다고 세어 봐요. 줄을 늘리면 얼마나 늘까요?","손님 주문",[...parent,child],
        {"한 줄":order,"세 줄":"INSERT INTO 주문 VALUES(1,3),(2,1),(1,2)"},
        S=>S.res.changed+"줄 × 2가지 = "+2*S.res.changed+"번이에요.","새 줄만 세는 모형이에요. 실제 시간은 색인과 DB의 검사 방식에 따라 달라요.",pair)
    ]),
    lesson("normalize","한 번만 적기","겹친 이름을 걷어 내고 번호로 이어요.","정규화 중복 이상 분리 역정규화",[
      lab("겹친 칸","같은 이름을 몇 번 더 썼나요?","주문마다 손님 이름을 베껴 쓴 공책이에요. 한 손님당 한 칸만 필요하다면 몇 칸을 더 썼을까요?","통합",flat,
        {"첫 두 줄":"SELECT * FROM 통합 WHERE 주문번호<=2","세 줄":"SELECT * FROM 통합"},
        S=>{const rows=S.res.rows,n=new Set(rows.map(r=>r[1])).size;return rows.length+"칸에서 손님 "+n+"명 몫을 빼면 "+(rows.length-n)+"칸이 겹쳐요.";}),
      lab("어긋난 이름","한 군데만 고치면 누가 맞죠?","가람이 봄으로 이름을 바꿨어요. 주문 번호로 한 줄만 고칠 때와 손님 번호로 찾을 때를 견줘요.","통합",flat,
        {"한 주문":"UPDATE 통합 SET 이름='봄' WHERE 주문번호=1","같은 손님":"UPDATE 통합 SET 이름='봄' WHERE 손님번호=1"},
        S=>S.choice?"1번 손님의 이름이 두 곳에서 함께 바뀌었어요.":"1번 손님이 봄과 가람, 두 이름으로 남았어요."),
      lab("새 꽃","주문 전에는 꽃을 못 적어요","새 꽃 작약이 왔는데 이 장부는 주문 번호와 손님 번호가 꼭 필요해요. 꽃 목록에 따로 적어 볼까요?",S=>S.choice===1?"꽃":"통합",[...flat,"CREATE TABLE 꽃(이름 TEXT PRIMARY KEY)"],
        {"주문 장부":"INSERT INTO 통합(꽃) VALUES('작약')","꽃 목록":"INSERT INTO 꽃 VALUES('작약')"},
        "가짜 주문을 만들지 않아도 작약이 목록에 올랐어요."),
      lab("마지막 주문","주문과 함께 사라진 이름","나래는 주문이 하나뿐이에요. 주문을 취소한 뒤 이 장부만 보고 이름을 알 수 있을까요?","통합",flat,
        {"나래 취소":"DELETE FROM 통합 WHERE 주문번호=2","가람 한 건":"DELETE FROM 통합 WHERE 주문번호=1"},
        S=>S.choice?"가람은 다른 주문에 이름이 남았어요.":"나래의 이름도 사라졌어요. 손님 명단을 따로 둘 이유예요."),
      lab("표 나누기","이름을 손님 표로 옮겨요","<b>정규화</b>로 이름을 한 곳에만 저장해요.",
        S=>S.choice===1?"손님 주문":"통합",[...split,"CREATE TABLE 손님(번호 INT PRIMARY KEY, 이름 TEXT)"],
        {"원본 보기":"SELECT * FROM 통합","이름 옮기기":"INSERT INTO 손님 SELECT DISTINCT 손님번호,이름 FROM 통합"},
        S=>S.choice?"손님 번호로 두 표를 이어요.":"DISTINCT로 중복된 줄을 한 번만 뽑아요.","표를 나눈 뒤 양쪽의 손님 번호를 대조해요.",{...pair,diagram:true}),
      lab("한 칸 한 값","한 줄에 꽃 한 종류씩 적어요","주문 1번의 ‘장미,튤립’을 한 칸에 넣으면 꽃별로 찾기 불편해요. 꽃 종류마다 줄을 만들어 보세요.",
        S=>S.choice===1?"접수 품목":"원본",["CREATE TABLE 원본(번호 INT, 꽃 TEXT)","INSERT INTO 원본 VALUES(1,'장미,튤립')","CREATE TABLE 접수(번호 INT PRIMARY KEY)","INSERT INTO 접수 VALUES(1)","CREATE TABLE 품목(주문 INT, 꽃 TEXT)"],
        {"목록 보기":"SELECT * FROM 원본","두 줄로":"INSERT INTO 품목 VALUES(1,'장미'),(1,'튤립')"},
        S=>S.choice?"주문 번호는 같고 꽃은 한 칸에 하나씩이에요.":"튤립 하나를 찾으려 해도 글자 안을 살펴야 해요.","",{...pair,diagram:true}),
      lab("읽기용 사본","자주 보는 목록은 묶어 둬요","매번 손님과 주문을 잇는 대신 읽기용 표에 합쳐 둘 수도 있어요. <b>역정규화</b>의 한 예예요.","손님 주문",
        [...parent,"CREATE TABLE 주문(번호 INT, 손님 INT)","INSERT INTO 주문 VALUES(1,1),(2,2),(3,1)","CREATE TABLE 게시판(번호 INT, 이름 TEXT)","INSERT INTO 게시판 SELECT 주문.번호,이름 FROM 주문 JOIN 손님 ON 손님=손님.번호","UPDATE 손님 SET 이름='봄' WHERE 번호=1"],
        {"바로 잇기":"SELECT 주문.번호,이름 FROM 주문 JOIN 손님 ON 주문.손님=손님.번호","저장한 목록":"SELECT * FROM 게시판"},
        S=>S.choice?"저장한 뒤 이름이 바뀌어 아직 가람으로 보여요.":"지금 명단을 이으니 새 이름 봄이 보여요.","읽기가 빨라질 수 있지만 원본이 바뀔 때 사본도 맞춰야 해요. 먼저 실제 속도를 재 봐요.")
    ]),
    lesson("er-diagram","관계 그리기","꽃다발 설계도에서 표와 열을 찾아요.","ERD 일대다 다대다 일대일 연결 표 JOIN",[
      lab("하나와 여럿","한 사람이 몇 번 주문할까요?","가족사진에 선을 긋듯 표 사이를 이은 그림이 <b>ERD</b>예요. 손님 한 명의 번호를 여러 주문에 적을 수 있어요.","손님 주문",[...parent,child,order],
        {"같은 손님":"INSERT INTO 주문 VALUES(1,2)","다른 손님":"INSERT INTO 주문 VALUES(2,2)"},
        "주문 쪽의 세 갈래는 여러 줄이 한 손님을 가리킬 수 있다는 뜻이에요.","",pair),
      lab("가운데 표","다발도 여럿, 꽃도 여럿이에요","한 다발에 여러 꽃이 들고 장미도 여러 다발에 쓰여요. 두 번호를 짝지어 담을 <b>연결 표</b>를 만들어요.","다발 구성 꽃",bouquet,
        {"두 번호":"CREATE TABLE 구성(다발 INT REFERENCES 다발(번호), 꽃 INT REFERENCES 꽃(번호), PRIMARY KEY(다발,꽃))","수량도":bridge},
        "두 번호를 함께 기본 키로 잡으면 같은 짝을 두 번 넣지 못해요.","",{...chain,lines:4}),
      lab("하나씩만","회원 카드가 두 장이라면?","카드 주인을 외래 키이자 <b>기본 키</b>로 정했어요. 한 손님에게 카드를 한 장 더 만들 수 있을까요?","손님 카드",[...parent,makeCard,"INSERT INTO 카드 VALUES(1,'A')"],
        {"같은 주인":"INSERT INTO 카드 VALUES(1,'B')","다른 주인":"INSERT INTO 카드 VALUES(2,'B')"},
        "주인 번호가 달라서 새 카드를 만들 수 있어요.","하나 대 하나여도 아직 카드가 없는 손님은 있을 수 있어요.",{ends:["11"]}),
      lab("선 끝 읽기","막대와 세 갈래를 찾아요","막대는 최대 하나, 세 갈래는 여럿을 뜻해요.",
        S=>S.choice===1?"손님 카드":"손님 주문",[...parent,child,order,makeCard,"INSERT INTO 카드 VALUES(1,'A')"],
        {"주문까지":"SELECT * FROM 주문","카드까지":"SELECT * FROM 카드"},
        S=>S.choice?"손님 한 명당 카드는 최대 한 장이에요.":"한 손님이 여러 번 주문할 수 있어요.","동그라미로 0개도 가능함을 나타내기도 해요.",{diagram:true,ends:S=>[S.choice===1?"11":"1N"]}),
      lab("다발 설계","송이 수를 어디에 적을까요?","봄 다발에는 장미 세 송이, 축하 다발에는 네 송이가 들어가요. 꽃에 적는 그림과 짝마다 적는 그림을 그려 봐요.",
        S=>S.choice===1?"다발 구성 꽃":"다발 꽃",S=>S.choice===1?filled:bouquet,
        {"꽃에":"ALTER TABLE 꽃 ADD 수량 INT DEFAULT 3","짝마다":"INSERT INTO 구성 VALUES(2,3,1)"},
        S=>S.choice?"구성의 첫째와 셋째 줄을 보세요. 같은 장미도 다발마다 수량이 달라요.":"장미 한 줄에는 두 다발의 서로 다른 수량을 담기 어려워요.","",{ends:S=>S.choice===1?chain.ends:["NN"]}),
      lab("표로 옮기기","선 하나마다 참조를 적어요","그림의 양끝 표를 먼저 만들었어요. 가운데 표에서 <b>REFERENCES</b>가 빠진 곳을 찾아 두 선을 완성해 보세요.","다발 구성 꽃",bouquet,
        {"다발만":"CREATE TABLE 구성(다발 INT REFERENCES 다발(번호), 꽃 INT, 수량 INT)","둘 다":bridge},
        S=>S.choice?"두 번호가 각자 가리킬 곳을 찾았어요.":"꽃 번호는 아직 검사하지 않아요. 꽃 열에도 REFERENCES 꽃(번호)를 붙여요.","",{lines:4,ends:S=>S.choice===0?["1N",null]:chain.ends}),
      lab("질문 길","다발 이름에서 꽃 이름까지","지도에서 건널 다리를 세듯 필요한 표 사이의 선을 세어 봐요. 봄 다발의 꽃 번호만 볼 때와 이름까지 볼 때를 견줘요.","다발 구성 꽃",filled,
        {"꽃 번호":"SELECT 구성.꽃 FROM 다발 JOIN 구성 ON 다발.번호=구성.다발 WHERE 다발.이름='봄'","꽃 이름":"SELECT 꽃.이름 FROM 다발 JOIN 구성 ON 다발.번호=구성.다발 JOIN 꽃 ON 구성.꽃=꽃.번호 WHERE 다발.이름='봄'"},
        S=>"JOIN "+S.last.match(/JOIN/g).length+"번으로 찾은 값은 "+S.res.rows.flat().map(esc).join(", ")+"예요.","",{...chain,diagram:true,lines:3})
    ])
  ];
})();
