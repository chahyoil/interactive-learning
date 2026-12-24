# Transformer Explainer

| 항목 | 내용 |
| --- | --- |
| 링크 | [https://poloclub.github.io/transformer-explainer/](https://poloclub.github.io/transformer-explainer/) |
| 분야 | 컴퓨터 과학 |
| 제작자 | Georgia Tech Polo Club |
| 규모 | 설명 20단계 |
| 한국어 | 미지원 |
| 출처 | Claude 추천 |

> 브라우저에서 진짜 GPT-2를 돌리며 다음 단어가 정해지는 과정을 눈으로

## 어떤 곳인가요

문장을 입력하면 실제 GPT-2(small) 모델이 브라우저 안에서 다음 단어를 예측하고, 그 사이의 임베딩·어텐션·확률 계산을 그림으로 보여줘요. 아래쪽에는 각 단계를 설명하는 글이 있어요.

**시작 추천:** 예제 문장으로 temperature를 바꿔 보기

## 시작하기

- 직접 쓴 문장을 넣으려면 모델(약 600MB)을 내려받아야 해요. 받는 동안에는 Examples의 예제로 해볼 수 있어요.
- 화면 오른쪽 아래의 설명 창을 넘기면서 보면 순서를 놓치지 않아요.
- 영어 사이트이고, GPT-2도 영어 모델이라 문장은 영어로 넣으세요.

## 진행 체크리스트

하나씩 끝낼 때마다 `[ ]` 를 `[x]` 로 바꿔 표시하세요.

- [ ] What is Transformer? 설명 창 끝까지 넘겨 보기
- [ ] Embedding: 단어가 토큰과 숫자로 바뀌는 과정
- [ ] Self-Attention: Query, Key, Value
- [ ] Masked Attention: 뒤 단어를 왜 가리는지
- [ ] MLP와 블록 반복
- [ ] Temperature를 낮게/높게 바꿔 확률 비교
- [ ] Top-k와 Top-p 차이 확인
- [ ] 직접 쓴 영어 문장 넣어 보기

## 미리 알아두면 좋은 용어

| 용어 | 뜻 |
| --- | --- |
| 토큰 | 모델이 글을 쪼개 읽는 단위 |
| 어텐션 | 지금 단어를 이해하려고 앞의 어떤 단어를 얼마나 볼지 정하는 계산 |
| Temperature | 낮으면 뻔한 단어, 높으면 다양한 단어를 고르게 하는 값 |
| Top-k / Top-p | 확률 높은 k개만 / 확률 합이 p가 될 때까지만 후보로 남기는 방법 |
| MLP | 어텐션 뒤에서 토큰마다 정보를 한 번 더 가공하는 층 |

## 막힐 때

- 처음에는 어텐션 안쪽 숫자를 다 이해하려 하지 말고, 입력 → 블록 반복 → 확률의 큰 흐름만 보세요.
- 느리면 다른 탭을 닫고 PC에서 열어 보세요. 모델이 내 컴퓨터에서 돌아가요.

## 같이 보면 좋은 사이트

- [LLM Visualization](llm-visualization.md) — GPT 구조를 3D로 펼쳐 놓고 숫자가 층을 지나가는 과정을 단계별로
- [AnimatedLLM](animatedllm.md) — LLM이 글을 쓰고 학습하는 과정을 재생 버튼으로 넘겨 보는 애니메이션
- [TensorFlow Playground](tensorflow-playground.md) — 신경망을 브라우저에서 직접 만들고 학습시켜 보기
- [Forward Pass](forward-pass.md) — 토큰화·어텐션부터 파인튜닝, 양자화, 추론 서빙까지 LLM을 깊게 파는 시각 가이드

## Claude에게 물어보기

막히면 이 파일 내용과 함께 질문하면 맥락을 바로 알아들어요. 스포일러가 싫으면 '답 말고 힌트만'이라고 덧붙이세요.

- "Transformer Explainer에서 temperature를 올리면 확률 막대가 왜 평평해지는지 숫자 예시로 보여줘"
- "어텐션에서 뒤에 오는 단어를 가리는(mask) 이유를 쉬운 예로 설명해줘"

## 내 메모

- 시작한 날:
- 다 본 날:
- 기억할 것:
