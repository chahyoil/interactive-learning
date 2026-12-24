# System Design Simulator

| 항목 | 내용 |
| --- | --- |
| 링크 | [https://systemdesignsimulator.org/](https://systemdesignsimulator.org/) |
| 분야 | 컴퓨터 과학 |
| 제작자 | Rahul Kumar |
| 규모 | 설계 27개 · 내부 원리 32개 · 알고리즘 47개 |
| 한국어 | 미지원 |
| 출처 | Claude 추천 |

> 시스템 디자인 면접 문제와 Raft·B-Tree·캐시 등 내부 원리를 움직이는 위젯으로

## 어떤 곳인가요

유명한 시스템 디자인 문제(URL 단축기, WhatsApp, 유튜브 등)를 움직이는 그림과 단계별 해설로 보여주는 무료 사이트예요. 저장 엔진, 합의, 캐시, 네트워크 같은 내부 원리를 직접 조작하는 위젯과 자료구조·알고리즘 위젯도 있어요.

**시작 추천:** URL Shortener → News Feed → 내부 원리의 Cache Strategies

## 시작하기

- 가입 없이 브라우저에서 바로 돼요. 영어 사이트예요.
- 설계 문제 목록은 https://systemdesignsimulator.org/designs.html , 내부 원리 목록은 https://systemdesignsimulator.org/internals.html 에 있어요.
- 해설을 읽기 전에 '나라면 어떤 부품을 둘까'를 먼저 적어 보세요.

## 진행 체크리스트

하나씩 끝낼 때마다 `[ ]` 를 `[x]` 로 바꿔 표시하세요.

- [ ] 설계: URL Shortener (가볍게 시작)
- [ ] 설계: Distributed Rate Limiter
- [ ] 설계: News Feed
- [ ] 설계: WhatsApp-style Messaging
- [ ] 설계: Payment System
- [ ] 내부 원리: Back-of-envelope Estimator로 규모 어림하기
- [ ] 내부 원리: Cache Strategies
- [ ] 내부 원리: CAP under Partition
- [ ] 내부 원리: B-Tree와 LSM-Tree 비교
- [ ] 내부 원리: Raft Consensus

## 미리 알아두면 좋은 용어

| 용어 | 뜻 |
| --- | --- |
| HLD | High-Level Design. 큰 부품과 연결만 그리는 전체 설계 |
| QPS | 1초에 들어오는 요청(쿼리) 수 |
| CAP | 네트워크가 끊겼을 때 일관성과 가용성 중 하나를 골라야 한다는 정리 |
| 쿼럼 | 여러 복제본 중 몇 대가 동의해야 성공으로 볼지 정한 수 |
| LSM-Tree | 쓰기를 모아 두었다가 파일로 내려 합치는 저장 구조 |

## 막힐 때

- 양이 많아서 처음부터 다 볼 필요는 없어요. 설계 문제 하나를 고르고, 거기 나온 내부 원리만 골라 보세요.
- 개념이 낯설면 Designed to Scale에서 같은 주제를 먼저 보고 돌아오세요.
- 설계가 부하를 받으면 어떻게 되는지 더 깊이 보고 싶으면 loadsketch에서 직접 만들어 보세요.

## 같이 보면 좋은 사이트

- [Designed to Scale](designed-to-scale.md) — 시스템 디자인: 확장, 로드 밸런싱, 샤딩, 뉴스피드·채팅 설계 실습
- [loadsketch](loadsketch.md) — 시스템 설계 시뮬레이터: 설계에 트래픽을 흘려 어디가 먼저 무너지는지 보고, 숨은 장애 찾기까지
- [Raft](raft.md) — 분산 합의 알고리즘 Raft: 서버 5대가 리더를 뽑고 로그를 맞추는 과정을 직접 조작
- [Algo Lab](algo-lab.md) — 자료구조·알고리즘을 움직이는 다이어그램으로 단계별 학습

## Claude에게 물어보기

막히면 이 파일 내용과 함께 질문하면 맥락을 바로 알아들어요. 스포일러가 싫으면 '답 말고 힌트만'이라고 덧붙이세요.

- "URL 단축기를 설계할 건데, 답 말고 먼저 따져 봐야 할 질문만 5개 알려줘"
- "B-Tree와 LSM-Tree를 각각 언제 쓰는지 예시로 비교해줘"

## 내 메모

- 시작한 날:
- 다 본 날:
- 기억할 것:
