"use strict";
/* ═════════ 요약표 ═════════ data-go="레슨 id:1"을 누르면 그 레슨으로 가요 */
const SHEET=()=>{
  const to=(id,t)=>`<a data-go="${id}:1" role="link" tabindex="0">${t}</a>`;
  const card=(t,b,w)=>`<section class="card${w?" wide":""}"><h3>${t}</h3>${b}</section>`;
  return `<h1>요약표</h1><p class="lead">데이터베이스 엔진 속 핵심을 한눈에 보는 표예요. 파란 글씨를 누르면 그 레슨으로 가요.</p>
<div class="sheet">
${card("페이지와 B+트리",table(["핵심","기억할 점"],[
  ["페이지 단위","디스크는 페이지째 읽고 써요 (보통 PG 8KB, InnoDB 16KB, 버전·설정마다 달라요)"],
  ["슬롯과 오버플로","행 위치는 슬롯 배열에 두고, 아주 큰 값은 따로 빼 둬요"],
  ["B+트리 층 수","수천만 줄도 보통 3~4층이라 페이지 몇 장이면 찾아요"],
  ["쪼개짐과 채움률","꽉 찬 잎은 반으로 쪼개지고, 무작위 삽입은 대략 70% 안팎(예시)으로 차요"]
])+`<p>${to("page-layout","페이지")}, ${to("btree-search","B+트리 찾기")}, ${to("btree-insert","쪼개기")}, ${to("btree-fill","채움률")}</p>`)}
${card("힙 vs 클러스터드",table(["구분","PostgreSQL (힙)","MySQL InnoDB (클러스터드)"],[
  ["행 저장 위치","아무 빈 페이지(힙)에 쌓아요","기본 키 B+트리 잎에 행이 들어요"],
  ["보조 인덱스","힙 위치(ctid)를 직접 가리켜요","기본 키 값을 가리켜 트리를 두 번 타요"],
  ["기본 키 길이","보조 인덱스 크기에 영향 적음","길수록 모든 보조 인덱스도 커져요"],
  ["범위 읽기","힙이 흩어지면 여러 페이지 읽기","기본 키 순서 범위 읽기가 빨라요"]
])+`<p>${to("heap-vs-clustered","힙과 클러스터드")}, ${to("secondary-lookup","보조 인덱스")}</p>`)}
${card("버퍼 풀과 더티 페이지",table(["개념","하는 일"],[
  ["버퍼 풀","자주 쓰는 페이지를 메모리에 담아 디스크 읽기를 줄여요"],
  ["교체 규칙","InnoDB는 앞뒤 나눈 LRU, PG는 시계 바늘 비슷한 방식 (버전마다 달라요)"],
  ["더티 페이지","메모리에서만 고친 페이지. 모아서 한꺼번에·뒤에서 디스크에 써요"],
  ["메모리 캐시","PG는 OS 캐시도 함께 쓰고, InnoDB는 버퍼 풀 위주로 써요"]
])+`<p>${to("buffer-pool","버퍼 풀")}, ${to("page-evict","페이지 교체")}, ${to("dirty-pages","더티 페이지")}</p>`)}
${card("WAL·redo와 복구",table(["단계","원리"],[
  ["먼저 로그 기록","데이터 페이지보다 WAL(PG)·redo(InnoDB) 로그를 먼저 순차 쓰기해요"],
  ["커밋 기준","보통 로그가 디스크에 닿은 때 확정돼요 (설정마다 달라요)"],
  ["체크포인트","그때까지 더티 페이지를 디스크에 내려, 이후 로그만 복구에 써요"],
  ["충돌 복구","로그를 앞에서부터 재생하고 커밋 안 한 작업은 취소해요 (MySQL 복제는 binlog 별도)"]
])+`<p>${to("wal-redo","WAL·redo")}, ${to("checkpoint","체크포인트")}, ${to("crash-recovery","충돌 복구")}</p>`)}
${card("MVCC 두 방식",table(["구분","PostgreSQL","MySQL InnoDB"],[
  ["UPDATE 방식","힙에 새 행 버전 추가 (설명용 xmin/xmax)","행 제자리를 고치고 옛 모습을 undo 로그에"],
  ["인덱스 갱신","인덱스 열 불변·자리 있으면 HOT 갱신","인덱스 열이 바뀔 때만 보조 인덱스 수정"],
  ["스냅샷 시점","RC는 문장마다, RR은 트랜잭션 처음","RC는 문장마다, RR은 트랜잭션 처음"],
  ["읽기·쓰기","일반 읽기는 잠그지 않고 옛 버전 조회","일반 읽기는 undo를 따라 옛 모습 조회"]
])+`<p>${to("mvcc-two-ways","MVCC 두 방식")}, ${to("row-versions","행 버전")}, ${to("snapshot-visible","스냅샷")}, ${to("hot-update","HOT 갱신")}</p>`)}
${card("VACUUM과 purge",table(["구분","PostgreSQL VACUUM","InnoDB purge"],[
  ["치우는 대상","아무도 안 보는 힙의 죽은 행 버전","더 볼 트랜잭션이 없는 옛 undo 기록"],
  ["공간 회수","빈칸 표시 후 재사용 (파일 크기는 보통 유지)","undo 공간을 비워 체인이 길어지지 않게"],
  ["가장 큰 방해꾼","오래 열린 트랜잭션이 기준 시점을 붙잡아 부풀림·undo 체인 증가","오래 열린 트랜잭션이 purge를 막아 읽기 비용 증가"]
])+`<p>${to("vacuum-bloat","VACUUM과 부풀림")}, ${to("undo-purge","undo와 purge")}</p>`)}
${card("격리 수준과 잠금",table(["주제","핵심 정리","배우는 곳"],[
  ["기본 격리 수준","보통 PostgreSQL READ COMMITTED, MySQL InnoDB REPEATABLE READ (버전·설정마다 달라요)",to("isolation-levels","격리 수준")],
  ["이상 현상","더티 리드·반복 불가·팬텀·쓰기 치우침·잃어버린 갱신을 격리 수준과 잠금으로 막아요",to("anomalies","이상 현상")],
  ["행 잠금 규칙","공유(S)+공유(S)만 함께 가능, 배타(X)는 혼자. 일반 읽기는 MVCC, 수정 전엔 FOR UPDATE",to("row-locks","행 잠금")],
  ["팬텀 차단 방식","InnoDB RR 잠그는 읽기는 다음 키 잠금(레코드+갭), PostgreSQL SERIALIZABLE은 SSI(충돌 시 재시도)",to("gap-lock","갭 잠금")+", "+to("isolation-levels","SSI")],
  ["교착 예방과 대응","기다림 그래프의 고리가 교착. 항상 같은 순서로 잠그고, 희생자 취소 시 재시도해요",to("deadlock-detect","교착 탐지")],
  ["느린 쿼리 진단","행 잠금·테이블 잠금(DDL 연쇄)·디스크 읽기·WAL 대기 이벤트를 보고 원인을 가려내요",to("what-waits","언제 기다리나")]
]),1)}
</div>`;
};
