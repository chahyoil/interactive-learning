# 8 Week SQL Challenge

| 항목 | 내용 |
| --- | --- |
| 링크 | [https://8weeksqlchallenge.com/](https://8weeksqlchallenge.com/) |
| 분야 | 컴퓨터 과학 |
| 제작자 | Data With Danny (Danny Ma) |
| 규모 | 케이스 스터디 8개 |
| 한국어 | 미지원 |
| 출처 | 내가 찾음 |

> 가상 가게(식당, 피자 배달, 은행 등) 데이터를 SQL로 분석하는 실전 케이스 스터디 8개

## 어떤 곳인가요

가상 가게의 상황과 데이터를 받고, 사장님의 질문에 SQL로 답하는 케이스 스터디 문제집이에요. 페이지 안의 DB Fiddle(PostgreSQL)에서 설치 없이 바로 쿼리를 돌릴 수 있어요. 문제는 무료이고, 공식 해답은 유료 강좌(Serious SQL)에 있어요.

**시작 추천:** Well-Structured Queries로 기초를 잡은 뒤 1번 Danny's Diner부터

## 시작하기

- 케이스 페이지의 DB Fiddle 링크를 열면 테이블이 이미 만들어져 있어요. 오른쪽 쿼리 칸에 쓰고 Run.
- 기본 DB는 PostgreSQL이에요. 날짜 함수 문법이 MySQL과 조금 달라요.
- 풀이를 이 폴더의 notes에 .sql 파일로 저장해 두면 나중에 다시 보기 좋아요.
- 공식 해답 대신 GitHub에서 '8 week sql challenge solution'을 검색해 자기 답과 비교할 수 있어요.

## 진행 체크리스트

하나씩 끝낼 때마다 `[ ]` 를 `[x]` 로 바꿔 표시하세요.

- [ ] 1. Danny's Diner: JOIN, 집계, 순위 (질문 10개 + 보너스)
- [ ] 2. Pizza Runner: 지저분한 데이터 정리, NULL·문자열 처리
- [ ] 3. Foodie-Fi: 구독 서비스 고객 흐름, 날짜 계산
- [ ] 4. Data Bank: 잔액, 누적 합계
- [ ] 5. Data Mart: 데이터 정제, 전후 비교 분석
- [ ] 6. Clique Bait: 웹사이트 이벤트·퍼널 분석
- [ ] 7. Balanced Tree Clothing Co.: 상품·카테고리 분석
- [ ] 8. Fresh Segments: 관심사 지표 분석

## 미리 알아두면 좋은 용어

| 용어 | 뜻 |
| --- | --- |
| DB Fiddle | 브라우저에서 SQL을 실행해 보는 온라인 도구 |
| 스키마 | 테이블들의 묶음과 구조 |
| 윈도 함수 | 행을 줄이지 않고 순위·누적합 등을 계산 (RANK() OVER …) |
| CTE | WITH로 쿼리를 단계별로 나누기 |
| 퍼널 | 방문 → 장바구니 → 구매처럼 단계별로 줄어드는 흐름 |

## 막힐 때

- 질문을 읽고 바로 쓰지 말고, '어떤 테이블이 필요하고 결과는 몇 행일지' 먼저 적어보세요.
- 긴 쿼리는 WITH로 한 단계씩 쪼개고, 단계마다 SELECT * 로 중간 결과를 확인하세요.
- 2번 Pizza Runner는 데이터 정리부터 해야 해서 1번보다 확 어려워요. 막혀도 정상이에요.
- Danny's Diner 보너스 'Rank All The Things'는 윈도 함수 연습에 딱이에요.

## 같이 보면 좋은 사이트

- [Well-Structured Queries](well-structured-queries.md) — SQL: 데이터베이스, 쿼리, 결과로 만든 앱 화면을 함께 애니메이션으로

## Claude에게 물어보기

막히면 이 파일 내용과 함께 질문하면 맥락을 바로 알아들어요. 스포일러가 싫으면 '답 말고 힌트만'이라고 덧붙이세요.

- "Danny's Diner 3번 질문을 풀었는데 내 쿼리가 맞는지 봐줘: (쿼리 붙여넣기)"
- "답은 말하지 말고 Pizza Runner 데이터 정리를 어디서부터 시작해야 할지 힌트만 줘"

## 내 메모

- 시작한 날:
- 다 본 날:
- 기억할 것:

