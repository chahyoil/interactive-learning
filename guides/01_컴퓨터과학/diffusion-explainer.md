# Diffusion Explainer

| 항목 | 내용 |
| --- | --- |
| 링크 | [https://poloclub.github.io/diffusion-explainer/](https://poloclub.github.io/diffusion-explainer/) |
| 분야 | 컴퓨터 과학 |
| 제작자 | Georgia Tech Polo Club |
| 규모 | — |
| 한국어 | 미지원 |
| 출처 | Claude 추천 |

> 글을 그림으로 바꾸는 Stable Diffusion이 노이즈를 걷어내는 과정을 단계별로

## 어떤 곳인가요

프롬프트가 숫자로 바뀌고, 노이즈뿐이던 그림이 50단계를 거치며 선명해지는 과정을 보여줘요. 프롬프트의 한 구절이나 설정을 바꾸면 결과가 어떻게 달라지는지 나란히 비교할 수 있어요.

**시작 추천:** 재생 버튼을 누르고 Timestep이 올라가는 모습 보기

## 시작하기

- Text Representation Generator와 Image Representation Refiner 상자를 누르면 안쪽이 펼쳐져요.
- 정해진 예제 프롬프트 중에서 고르는 방식이에요. 새 그림을 직접 만드는 사이트는 아니에요.
- 영어 사이트예요.

## 진행 체크리스트

하나씩 끝낼 때마다 `[ ]` 를 `[x]` 로 바꿔 표시하세요.

- [ ] 노이즈에서 그림이 나오는 과정 끝까지 재생
- [ ] Text Representation: 토큰화와 텍스트 인코더
- [ ] Image Representation Refiner: 노이즈 예측과 제거
- [ ] Guidance scale을 0, 1, 7, 20으로 비교
- [ ] Seed를 바꿔 같은 프롬프트의 다른 결과 보기
- [ ] 프롬프트 구절을 바꿔 차이 비교

## 미리 알아두면 좋은 용어

| 용어 | 뜻 |
| --- | --- |
| 디퓨전 | 노이즈를 조금씩 걷어내며 그림을 만드는 방법 |
| Timestep | 노이즈를 걷어내는 단계 번호 |
| UNet | 지금 그림에서 어떤 노이즈를 뺄지 예측하는 신경망 |
| CLIP | 글과 그림을 같은 숫자 공간에 놓는 모델 |
| Guidance scale | 프롬프트를 얼마나 강하게 따를지 정하는 값 |
| Seed | 처음 노이즈를 정하는 번호 |

## 막힐 때

- 모델이 그림을 바로 그리는 게 아니라 '뺄 노이즈'를 맞힌다는 점만 잡으면 나머지가 쉬워요.
- 토큰과 임베딩이 낯설면 Transformer Explainer의 Embedding 부분을 먼저 보세요.

## 같이 보면 좋은 사이트

- [CNN Explainer](cnn-explainer.md) — 이미지를 알아보는 신경망(CNN)의 모든 층을 눌러 보며 계산 과정까지
- [GAN Lab](gan-lab.md) — 생성자와 판별자가 겨루며 학습하는 GAN을 브라우저에서 직접 훈련
- [Transformer Explainer](transformer-explainer.md) — 브라우저에서 진짜 GPT-2를 돌리며 다음 단어가 정해지는 과정을 눈으로

## Claude에게 물어보기

막히면 이 파일 내용과 함께 질문하면 맥락을 바로 알아들어요. 스포일러가 싫으면 '답 말고 힌트만'이라고 덧붙이세요.

- "디퓨전 모델이 노이즈에서 그림을 만드는 과정을 조각하기에 비유해서 설명해줘"
- "Guidance scale을 너무 높이면 그림이 왜 어색해지는지 설명해줘"

## 내 메모

- 시작한 날:
- 다 본 날:
- 기억할 것:
