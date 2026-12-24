# The Command Line Murders

| 항목 | 내용 |
| --- | --- |
| 링크 | [https://github.com/veltman/clmystery](https://github.com/veltman/clmystery) |
| 분야 | 리눅스·셸 |
| 제작자 | Noah Veltman |
| 규모 | — |
| 한국어 | 미지원 |
| 출처 | Claude 추천 |

> 파일 속 단서를 grep 등으로 뒤져 범인을 찾는 추리 게임

## 어떤 곳인가요

살인 사건 자료가 담긴 폴더를 받아, 명령어로 단서를 찾아 범인을 밝히는 추리 게임이에요.

## 시작하기

- 내 컴퓨터 터미널에서 해요. Windows라면 WSL이나 Git Bash.
- `git clone https://github.com/veltman/clmystery.git` 또는 GitHub에서 ZIP 다운로드.
- `cd clmystery` 후 `cat instructions` 부터. 명령어가 막막하면 `cat cheatsheet.md`.

## 진행 체크리스트

하나씩 끝낼 때마다 `[ ]` 를 `[x]` 로 바꿔 표시하세요.

- [ ] instructions 읽기
- [ ] crimescene 파일에서 단서 찾기
- [ ] hint 파일은 정말 막혔을 때만 하나씩
- [ ] 범인 이름으로 정답 확인 (instructions에 방법 설명)

## 미리 알아두면 좋은 용어

| 용어 | 뜻 |
| --- | --- |
| grep -A / -B | 찾은 줄의 뒤 / 앞 몇 줄까지 함께 보기 |
| head -n | 앞에서 n줄만 보기 |

## 막힐 때

- 단서 파일이 커요. 바로 cat 하지 말고 grep으로 좁히세요.
- 찾은 단서는 notes 폴더에 적어가며 추리하세요.

## 같이 보면 좋은 사이트

- [cmdchallenge](cmdchallenge.md) — 한 줄 명령어로 푸는 bash 문제를 브라우저에서 바로
- [Bashcrawl](bashcrawl.md) — 디렉터리를 던전처럼 탐험하는 터미널 어드벤처

## Claude에게 물어보기

막히면 이 파일 내용과 함께 질문하면 맥락을 바로 알아들어요. 스포일러가 싫으면 '답 말고 힌트만'이라고 덧붙이세요.

- "clmystery에서 CLUE 단어로 걸러낸 다음 뭘 해야 할지 힌트만 줘"

## 내 메모

- 시작한 날:
- 다 본 날:
- 기억할 것:

