# Forward Pass

| 항목 | 내용 |
| --- | --- |
| 링크 | [https://www.forwardpass.dev/](https://www.forwardpass.dev/) |
| 분야 | 컴퓨터 과학 |
| 제작자 | Dor Bernsohn |
| 규모 | 주제 8개 |
| 한국어 | 미지원 |
| 출처 | Claude 추천 |

> 토큰화·어텐션부터 파인튜닝, 양자화, 추론 서빙까지 LLM을 깊게 파는 시각 가이드

## 어떤 곳인가요

프롬프트를 넣은 뒤 답이 나오기까지를 따라가는 기본편과, 어텐션·임베딩·토크나이저·학습·최신 기법·양자화·추론 엔진을 따로 깊게 다루는 주제별 가이드가 있어요. 시각화와 파이썬 코드가 함께 나와요.

**시작 추천:** Inside the Transformer 5개 장부터

## 시작하기

- 기본편은 https://www.forwardpass.dev/transformer 예요.
- 가입이나 API 키가 필요 없고 브라우저 안에서 돌아가요. 영어 사이트예요.
- 기초 그림을 이미 본 사람에게 맞아요. 처음이면 AnimatedLLM이나 Transformer Explainer를 먼저 보세요.

## 진행 체크리스트

하나씩 끝낼 때마다 `[ ]` 를 `[x]` 로 바꿔 표시하세요.

- [ ] Inside the Transformer (5개 장)
- [ ] Embeddings (7개 장)
- [ ] The Attention Mechanism (8개 장)
- [ ] Tokenizer Training (6개 장)
- [ ] Training & Fine-tuning (6개 장)
- [ ] Modern Techniques (5개 장)
- [ ] Quantization (6개 장)
- [ ] The Inference Engine (12개 장)
- [ ] Architecture Explorer로 모델 구조 비교

## 미리 알아두면 좋은 용어

| 용어 | 뜻 |
| --- | --- |
| BPE | 자주 붙어 나오는 글자를 합쳐 가며 토큰 사전을 만드는 방법 |
| SFT / RLHF | 모범 답안으로 가르치기 / 사람의 선호로 다듬기 |
| 양자화 | 숫자를 덜 정밀하게 저장해 모델을 작게 만드는 것 |
| KV 캐시 | 앞에서 계산한 어텐션 값을 저장해 다시 계산하지 않는 방법 |
| MoE | 전문가 여러 개 중 일부만 골라 계산하는 구조 |

## 막힐 때

- 앞에서부터 다 보지 않아도 돼요. 기본편 다음에는 궁금한 주제 하나만 골라 들어가세요.
- 용어가 막히면 기본편 페이지 아래의 Reference Glossary를 펼쳐 보세요.

## 같이 보면 좋은 사이트

- [Transformer Explainer](transformer-explainer.md) — 브라우저에서 진짜 GPT-2를 돌리며 다음 단어가 정해지는 과정을 눈으로
- [LLM Visualization](llm-visualization.md) — GPT 구조를 3D로 펼쳐 놓고 숫자가 층을 지나가는 과정을 단계별로
- [AI Atlas](ai-atlas.md) — AI 에이전트, LLM, MCP, Azure, 시스템 디자인, DevOps 등을 애니메이션 다이어그램과 내레이션으로
- [NexoraHub](nexorahub.md) — AI 학습 허브: LLM·RAG·에이전트 학습 코스 8개, AI 퀴즈·플래시카드, AI 튜터, 매일 2분 챌린지

## Claude에게 물어보기

막히면 이 파일 내용과 함께 질문하면 맥락을 바로 알아들어요. 스포일러가 싫으면 '답 말고 힌트만'이라고 덧붙이세요.

- "KV 캐시가 없으면 글이 길어질수록 왜 느려지는지 숫자 예시로 보여줘"
- "SFT, RLHF, DPO의 차이를 한 줄씩 비교하고 언제 쓰는지 알려줘"

## 내 메모

- 시작한 날:
- 다 본 날:
- 기억할 것:
