# Learn Git Branching

| 항목 | 내용 |
| --- | --- |
| 링크 | [https://learngitbranching.js.org/](https://learngitbranching.js.org/) |
| 분야 | 컴퓨터 과학 |
| 제작자 | Peter Cottle |
| 규모 | — |
| 한국어 | 지원 |
| 출처 | Claude 추천 |

> 브라우저에서 Git 명령어를 입력하며 브랜치 구조를 눈으로 확인

## 어떤 곳인가요

Git 명령어를 치면 커밋 그래프가 바로 그림으로 바뀌는 게임형 튜토리얼이에요. 목표 그래프와 똑같이 만들면 레벨 클리어예요.

**시작 추천:** Main → Introduction Sequence

## 시작하기

- 명령창에 `locale ko` 를 입력하면 한국어로 바뀌어요.
- `levels` 로 레벨 목록, `undo` 로 되돌리기, `reset` 으로 레벨 초기화, `show goal` 로 목표 다시 보기.
- 정말 막히면 `show solution` (가능하면 마지막 수단으로).

## 진행 체크리스트

하나씩 끝낼 때마다 `[ ]` 를 `[x]` 로 바꿔 표시하세요.

- [ ] Main: Introduction Sequence (commit, branch, merge, rebase)
- [ ] Main: Ramping Up (HEAD, 상대 참조 ^ ~, reset/revert)
- [ ] Main: Moving Work Around (cherry-pick, interactive rebase)
- [ ] Main: A Mixed Bag
- [ ] Main: Advanced Topics
- [ ] Remote 탭: clone, fetch, pull, push

## 미리 알아두면 좋은 용어

| 용어 | 뜻 |
| --- | --- |
| 커밋 | 저장된 스냅샷 하나 |
| 브랜치 | 커밋을 가리키는 이름표 |
| HEAD | 지금 내가 서 있는 위치 |
| merge / rebase | 두 갈래를 합치기 / 내 커밋을 다른 곳 위로 옮겨 붙이기 |

## 막힐 때

- 명령을 치기 전에 그래프가 어떻게 바뀔지 예측하고 쳐보세요.
- rebase가 헷갈리면 '커밋을 복사해서 새 자리에 붙이고 원래 것은 버린다'로 생각하세요.

## 같이 보면 좋은 사이트

- [The Missing Semester](../02_리눅스셸/missing-semester.md) — MIT 강의: 셸, 셸 스크립트, Vim, Git 등 개발 도구 사용법

## Claude에게 물어보기

막히면 이 파일 내용과 함께 질문하면 맥락을 바로 알아들어요. 스포일러가 싫으면 '답 말고 힌트만'이라고 덧붙이세요.

- "git rebase -i 로 커밋 순서를 바꾸는 과정을 단계별로 설명해줘"

## 내 메모

- 시작한 날:
- 다 본 날:
- 기억할 것:

