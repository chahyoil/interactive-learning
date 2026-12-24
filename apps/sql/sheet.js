"use strict";
/* ═════════ 요약표 ═════════ data-go="레슨 id:단계"를 누르면 그 레슨으로 가요 */
const to=(id,t,s=1)=>`<a data-go="${id}:${s}" role="link" tabindex="0">${t}</a>`;
const SHEET=()=>{
  const card=(t,b,w)=>`<section class="card${w?" wide":""}"><h3>${t}</h3>${b}</section>`;
  // NULL의 세 가지 참거짓을 해석기로 실제 계산해요
  const db=SQLX.db({t:{cols:["a"],rows:[[1]]}},1), V=["TRUE","FALSE","NULL"], nm={1:"참",0:"거짓",null:"모름"};
  const ev=e=>{ const r=db.run(`SELECT ${e} AS v FROM t`); return nm[r.rows[0]?.[0]??null]; };
  const logic=table(["A","B","A AND B","A OR B","NOT A"],[["TRUE","NULL"],["FALSE","NULL"],["NULL","NULL"],["TRUE","FALSE"]].map(([a,b])=>[a,b,ev(`${a} AND ${b}`),ev(`${a} OR ${b}`),ev(`NOT ${a}`)]));
  // JOIN 종류별 줄 수도 실제로 세요 (손님 6줄, 주문 12줄)
  const shop=SQLX.db({customers:{cols:["id","name"],rows:[[1,"가람"],[2,"나래"],[3,"다온"],[4,"라희"],[5,"마루"],[6,"바다"]]},orders:{cols:["id","customer_id"],rows:[[1,1],[2,2],[3,1],[4,3],[5,4],[6,2],[7,1],[8,5],[9,3],[10,1],[11,4],[12,2]]}},1);
  const cnt=s=>shop.run(s).rows.length, joins=[["JOIN","짝이 있는 줄만",cnt("SELECT * FROM customers c JOIN orders o ON o.customer_id = c.id")],["LEFT JOIN","왼쪽은 모두, 짝 없으면 NULL",cnt("SELECT * FROM customers c LEFT JOIN orders o ON o.customer_id = c.id")],["CROSS JOIN","모든 짝",cnt("SELECT * FROM customers c CROSS JOIN orders o")]];
  return `<h1>요약표</h1><p class="lead">SQL을 쓰다가 곁에 두고 보는 표예요. 파란 글씨를 누르면 그 레슨으로 가요.</p>
<div class="sheet">
${card("질문이 실행되는 순서",`<table class="calc">${["FROM: 표를 펼치고 JOIN으로 이어요","WHERE: 묶기 전의 줄을 걸러요","GROUP BY: 같은 값끼리 묶어요","HAVING: 묶은 다음의 묶음을 걸러요","SELECT: 열과 계산을 골라 이름을 붙여요","ORDER BY: 줄을 세워요","LIMIT: 위에서 몇 줄만 남겨요"].map((t,i)=>`<tr><td>${i+1}</td><td>${t}</td></tr>`).join("")}</table><p>적는 순서와 달라서 SELECT의 별칭을 WHERE에서는 못 써요. ${to("group","묶어서 세기",5)}, ${to("where-more","조건 더 잘 걸기")}</p>`,1)}
${card("NULL의 세 가지 참거짓",logic+`<p>NULL은 ‘모름’이에요. = NULL로는 못 찾고 IS NULL을 써요. AVG와 COUNT(열)은 NULL을 빼고 세요. ${to("empty-value","비어 있는 칸")}</p>`)}
${card("JOIN 종류와 줄 수",table(["종류","남기는 줄","손님 6 · 주문 12"],joins.map(j=>[j[0],j[1],j[2]+"줄"]))+`<p>ON을 빠뜨리면 모든 짝(6×12=72줄)이 나와요. 이어서 합계가 부풀지 않았는지 확인해요. ${to("join","표 이어 붙이기")}, ${to("self-join","한 표를 두 번 쓰기")}</p>`)}
${card("서브쿼리·집합·창 함수 고르기",table(["이럴 때","쓸 것"],[["평균보다 큰 값 같은 한 값과 견줘요","서브쿼리 "+to("subquery","질문 안의 질문")],["두 결과를 위아래로 쌓거나 빼요","UNION, INTERSECT, EXCEPT "+to("set-ops","쌓고 빼기")],["줄은 그대로 두고 순위·누적을 붙여요","창 함수 "+to("window","묶지 않고 붙이기")],["묶어서 줄을 줄여요","GROUP BY "+to("group","묶어서 세기")],["같은 표의 다른 줄과 짝지어요","표 별명 둘 "+to("self-join","한 표를 두 번 쓰기")]])+`<p>같은 답이 나온다면 읽기 쉬운 쪽을 먼저 골라요.</p>`)}
${card("표 설계와 약속",table(["하고 싶은 것","쓰는 것"],[["줄의 이름표","PRIMARY KEY "+to("create-table","표 만들기")],["없는 손님으로 주문 못 넣기","FOREIGN KEY "+to("foreign-key","표 사이의 약속")],["겹침 막기, 값 범위 막기","UNIQUE, CHECK"],["빈 값 막고 기본값 두기","NOT NULL, DEFAULT"],["같은 정보는 한 번만 적기","표 나누기 "+to("normalize","한 번만 적기")],["표의 관계를 먼저 그리기","관계 그림 "+to("er-diagram","관계 그리기")]])+`<p>고치기 전에는 같은 WHERE로 먼저 SELECT해요. ${to("update-delete","고치고 지우기")}, ${to("insert","줄 넣기")}</p>`)}
${card("색인이 듣는 조건과 안 듣는 조건",table(["조건","색인"],[["day = '금'","들어요"],["day LIKE '금%' (앞부분 일치)","대개 들어요 (DB마다 달라요)"],["day LIKE '%금'","안 들어요"],["ABS(qty) = 5 (열에 함수)","안 들어요"],["(day, customer_id) 색인에서 customer_id만","안 들어요 (앞 열부터)"],["표가 작거나 맞는 줄이 아주 많아요","다 읽는 편이 빨라요"]])+`<p>색인이 많으면 쓰기가 느려져요. ${to("index","찾아보기 색인")}, ${to("query-plan","실행 계획 읽기")}</p>`)}
${card("트랜잭션과 동시 수정",table(["상황","막는 방법"],[["여러 문장이 함께 되거나 함께 없어야 해요","BEGIN … COMMIT, 틀리면 ROLLBACK "+to("transaction","모두 아니면 하나도")],["읽고 계산해서 덮어쓰면 수정이 사라져요","qty = qty - 1처럼 DB가 계산해요"],["재고가 0 밑으로 내려가요","UPDATE … WHERE qty > 0, 바뀐 줄 수 확인 "+to("concurrency","동시에 고치면",7)],["서로 열쇠를 기다리며 멈춰요","같은 순서로 잠그기, 시간 제한"],["읽은 뒤 누가 고쳤는지 알고 싶어요","버전 번호로 확인하기"],["입력을 문장에 붙이면 따옴표에서 깨져요","자리 표시자 "+to("safe-sql","안전하게 맡기기")]])+`<p>묶음은 짧게 열어요. 밖의 서비스를 기다리는 동안 열어 두지 않아요.</p>`)}
</div>`;
};
