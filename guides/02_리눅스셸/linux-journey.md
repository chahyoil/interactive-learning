# Linux Journey

| 항목 | 내용 |
| --- | --- |
| 링크 | [https://labex.io/linuxjourney](https://labex.io/linuxjourney) |
| 분야 | 리눅스·셸 |
| 제작자 | LabEx (오픈소스) |
| 규모 | 모듈 19개 |
| 한국어 | 확인 필요 |
| 출처 | Claude 추천 |

> 리눅스 기초부터 파일, 권한, 프로세스, 네트워킹까지 구조화된 무료 강좌

## 어떤 곳인가요

짧은 글과 연습 문제로 리눅스를 처음부터 차근차근 배우는 오픈소스 강좌예요. help, man, whatis처럼 도움말 찾는 법도 가르쳐줘요.

**시작 추천:** 리눅스 입문은 여기부터

## 시작하기

- 따라 칠 리눅스가 필요해요. Windows라면 WSL(Ubuntu)을 설치하거나, iximiuz Labs 같은 브라우저 리눅스를 쓰세요.
- WSL 설치: PowerShell(관리자)에서 `wsl --install` 후 재부팅.

## 진행 체크리스트

하나씩 끝낼 때마다 `[ ]` 를 `[x]` 로 바꿔 표시하세요.

- [ ] Getting Started / Command Line (pwd, cd, ls, touch, cp, mv, rm, mkdir)
- [ ] Text-Fu (stdout/stdin, 파이프, cat, head, tail, grep, sort)
- [ ] Advanced Text-Fu (vim, nano 등 편집기)
- [ ] User Management (sudo, 사용자, 그룹)
- [ ] Permissions (chmod, chown, 권한 비트)
- [ ] Processes (ps, top, kill, 백그라운드 작업)
- [ ] Packages (apt 등 패키지 관리)
- [ ] Filesystem / Devices
- [ ] Networking 기초
- [ ] 나머지 모듈

## 미리 알아두면 좋은 용어

| 용어 | 뜻 |
| --- | --- |
| 디렉터리 | 폴더 |
| 경로 | /home/user 같은 위치. 절대 경로는 /로 시작 |
| 파이프 \| | 앞 명령의 출력을 뒤 명령의 입력으로 |
| 리디렉션 > >> | 출력을 파일로 덮어쓰기 / 이어쓰기 |
| 권한 rwx | 읽기·쓰기·실행. 소유자/그룹/기타 순 |
| sudo | 관리자 권한으로 실행 |

## 막힐 때

- 읽기만 하지 말고 한 줄 한 줄 꼭 직접 쳐보세요.
- 명령어 뜻이 궁금하면 explainshell에 붙여넣어 보세요.
- rm은 휴지통이 없어요. 연습은 빈 폴더(mkdir practice)에서 하세요.

## 같이 보면 좋은 사이트

- [iximiuz Labs Shell Gyms](iximiuz-shell-gyms.md) — 브라우저에서 진짜 리눅스 환경을 띄워 셸 기초를 손에 익히는 실습
- [OS Visualized](../01_컴퓨터과학/os-visualized.md) — 운영체제: 프로세스, CPU 스케줄링, 동기화, 메모리, 파일 시스템, 가상화를 3D 애니메이션으로
- [pwn.college](../03_보안/pwn-college.md) — 브라우저 속 실제 리눅스 환경에서 해킹 실습, 벨트 제도
- [OverTheWire Bandit](overthewire-bandit.md) — SSH로 실제 서버에 접속해 다음 레벨 비밀번호를 찾는 워게임
- [explainshell](explainshell.md) — 명령어를 붙여넣으면 옵션 하나하나를 man 페이지와 연결해 설명

## Claude에게 물어보기

막히면 이 파일 내용과 함께 질문하면 맥락을 바로 알아들어요. 스포일러가 싫으면 '답 말고 힌트만'이라고 덧붙이세요.

- "리눅스 권한 rwxr-x--- 를 숫자(chmod)로 바꾸는 법을 설명해줘"
- "파이프와 리디렉션 차이를 예제 3개로 보여줘"

## 내 메모

- 시작한 날:
- 다 본 날:
- 기억할 것:

