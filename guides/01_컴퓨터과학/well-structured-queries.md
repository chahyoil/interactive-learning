# Well-Structured Queries

| 항목 | 내용 |
| --- | --- |
| 링크 | [https://well-structured-queries.vercel.app/](https://well-structured-queries.vercel.app/) |
| 분야 | 컴퓨터 과학 |
| 제작자 | Dilum Sanjaya |
| 규모 | 레슨 57개 · 9장 · 278단계 |
| 한국어 | 아마 지원 |
| 출처 | Claude 추천 |

> SQL: 데이터베이스, 쿼리, 결과로 만든 앱 화면을 함께 애니메이션으로

## 어떤 곳인가요

단계마다 데이터베이스 테이블, 쿼리 결과, 그 결과로 만든 앱 화면을 한꺼번에 보여주는 SQL 강좌예요. 쿼리를 바꾸면 세 화면이 같이 움직여서 'SQL이 앱의 어느 부분이 되는지' 감이 와요.

## 시작하기

- 쿼리 한 줄을 바꿀 때마다 결과 표의 어느 행이 사라지고 남는지 보세요.
- 실습 후 8 Week SQL Challenge로 넘어가면 직접 쿼리를 짜볼 수 있어요.

## 진행 체크리스트

하나씩 끝낼 때마다 `[ ]` 를 `[x]` 로 바꿔 표시하세요.

- [ ] SELECT, FROM: 열 고르기
- [ ] WHERE: 행 걸러내기
- [ ] ORDER BY, LIMIT
- [ ] 집계 함수 COUNT, SUM, AVG
- [ ] GROUP BY, HAVING
- [ ] JOIN (INNER, LEFT)
- [ ] 서브쿼리, CTE(WITH)
- [ ] 윈도 함수 (RANK, ROW_NUMBER)
- [ ] 앱의 실제 장 구성에 맞춰 체크하세요

## 미리 알아두면 좋은 용어

| 용어 | 뜻 |
| --- | --- |
| 테이블 / 행 / 열 | 엑셀 시트 / 한 줄 / 한 칸 제목 |
| 기본 키(PK) | 행 하나를 유일하게 구별하는 열 |
| 외래 키(FK) | 다른 테이블의 기본 키를 가리키는 열 |
| JOIN | 두 테이블을 공통 열로 이어 붙이기 |
| NULL | 값이 '없음'. 0이나 빈 문자열과 다름 |
| CTE | WITH로 이름 붙인 임시 결과. 긴 쿼리를 나눠 읽기 좋게 |

## 막힐 때

- SQL은 쓰는 순서(SELECT…FROM…WHERE)와 실행 순서(FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY)가 달라요. 헷갈리면 실행 순서로 읽어보세요.
- JOIN이 헷갈리면 두 테이블을 종이에 나란히 적고 선으로 연결해 보세요.

## 같이 보면 좋은 사이트

- [8 Week SQL Challenge](8-week-sql-challenge.md) — 가상 가게(식당, 피자 배달, 은행 등) 데이터를 SQL로 분석하는 실전 케이스 스터디 8개
- [Designed to Scale](designed-to-scale.md) — 시스템 디자인: 확장, 로드 밸런싱, 샤딩, 뉴스피드·채팅 설계 실습

## Claude에게 물어보기

막히면 이 파일 내용과 함께 질문하면 맥락을 바로 알아들어요. 스포일러가 싫으면 '답 말고 힌트만'이라고 덧붙이세요.

- "LEFT JOIN 결과에 NULL이 생기는 이유를 작은 예제 표로 보여줘"
- "GROUP BY와 윈도 함수 차이를 같은 데이터로 비교해줘"

## 내 메모

- 시작한 날:
- 다 본 날:
- 기억할 것:

