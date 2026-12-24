# LLM Visualization

| 항목 | 내용 |
| --- | --- |
| 링크 | [https://bbycroft.net/llm](https://bbycroft.net/llm) |
| 분야 | 컴퓨터 과학 |
| 제작자 | Brendan Bycroft |
| 규모 | 모델 4개 · 단계별 해설 |
| 한국어 | 미지원 |
| 출처 | Claude 추천 |

> GPT 구조를 3D로 펼쳐 놓고 숫자가 층을 지나가는 과정을 단계별로

## 어떤 곳인가요

GPT 모델 전체를 3D 블록으로 보여주고, 글자 여섯 개를 알파벳순으로 정렬하는 아주 작은 모델(nano-gpt)이 계산하는 과정을 한 단계씩 설명해요. GPT-2와 GPT-3의 크기도 나란히 비교할 수 있어요.

**시작 추천:** nano-gpt의 Introduction부터 순서대로

## 시작하기

- Space 키나 Continue 버튼으로 다음 설명으로 넘어가요.
- 오른쪽 3D 모델은 마우스로 돌리고 확대할 수 있어요. PC 화면이 편해요.
- 영어 사이트예요. Transformer Explainer로 큰 흐름을 먼저 잡고 오면 훨씬 쉬워요.

## 진행 체크리스트

하나씩 끝낼 때마다 `[ ]` 를 `[x]` 로 바꿔 표시하세요.

- [ ] Introduction, Preliminaries
- [ ] Embedding
- [ ] Layer Norm
- [ ] Self Attention
- [ ] Projection, MLP
- [ ] Transformer (블록이 여러 번 쌓이는 모습)
- [ ] Softmax, Output
- [ ] nano-gpt와 GPT-3 크기 비교하기

## 미리 알아두면 좋은 용어

| 용어 | 뜻 |
| --- | --- |
| 파라미터 | 학습으로 정해지는 숫자. 이 예제의 nano-gpt는 약 8만 5천 개 |
| 행렬 곱 | 숫자 표 두 개를 곱하는 계산. LLM 계산의 대부분 |
| Layer Norm | 값이 너무 커지거나 작아지지 않게 고르는 단계 |
| Softmax | 점수들을 합이 1인 확률로 바꾸는 함수 |

## 막힐 때

- Self Attention에서 막히는 게 정상이에요. Q, K, V가 각각 어디서 나오는지만 먼저 따라가 보세요.
- 행렬 곱이 낯설면 칸 하나를 골라 어떤 행과 열에서 왔는지만 확인해 보세요.

## 같이 보면 좋은 사이트

- [Transformer Explainer](transformer-explainer.md) — 브라우저에서 진짜 GPT-2를 돌리며 다음 단어가 정해지는 과정을 눈으로
- [AnimatedLLM](animatedllm.md) — LLM이 글을 쓰고 학습하는 과정을 재생 버튼으로 넘겨 보는 애니메이션
- [Forward Pass](forward-pass.md) — 토큰화·어텐션부터 파인튜닝, 양자화, 추론 서빙까지 LLM을 깊게 파는 시각 가이드

## Claude에게 물어보기

막히면 이 파일 내용과 함께 질문하면 맥락을 바로 알아들어요. 스포일러가 싫으면 '답 말고 힌트만'이라고 덧붙이세요.

- "LLM Visualization에서 Q, K, V 행렬이 나오는데 도서관 검색에 비유해서 설명해줘"
- "nano-gpt 예제에서 임베딩부터 출력까지 행렬 크기가 어떻게 바뀌는지 표로 정리해줘"

## 내 메모

- 시작한 날:
- 다 본 날:
- 기억할 것:
