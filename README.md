# 나눔뽑기 🎡

한 대의 폰으로 다같이 — 3D 캡슐 뽑기 머신에서 질문을 뽑아 함께 나누는 모임용 질문 게임.
수련회 조모임처럼 여러 명이 둘러앉아 폰 하나를 가운데 두고 사용해요.

## 진행 방식

1. **1탄 「내가 더 선호하는 것은?」** — 밸런스 질문 12개가 **무작위 순서**로 나와요. 유리돔의 캡슐이 뽑을 때마다 하나씩 줄어들어요.
2. 12개를 모두 나누면 머신에 새 캡슐이 채워지고 **2탄 「그 상황에 나라면 어떻게 할 것인가?」**가 시작돼요. 2탄은 **정해진 순서대로** 나와요.
3. 모든 질문을 나누면 마무리 화면이 나와요.

## 실행

```bash
npm install
npm run dev    # http://localhost:3000
```

배포는 정적 페이지라 Vercel에 그대로 올리면 됩니다 (`vercel deploy`).

## 질문 수정

질문은 전부 `lib/questions.ts` 한 파일에 있어요.

- `T1_QUESTIONS` — 1탄 밸런스 질문 (`balance(번호, "A 선택지", "B 선택지")`)
- `T2_QUESTIONS` — 2탄 상황 질문 (`open(번호, "상황 설명")`), 배열 순서 그대로 등장
- 개수는 자유 — 진행도 점, 돔 속 캡슐 수, 마무리 카운트가 자동으로 맞춰져요.

앱 이름/문구는 `components/Overlays.tsx`(화면 문구)와 `app/layout.tsx`(브라우저 탭 제목)에 있어요.

## 구조

- `components/Experience.tsx` — 3D 캔버스, 카메라, 조명, 배경 장식
- `components/Machine.tsx` — 뽑기 머신 본체 + 돔 속 캡슐
- `components/DispensedCapsule.tsx` — 배출 캡슐 애니메이션 + 컨페티
- `components/Overlays.tsx` — 질문 카드, 진행도, 버튼 등 화면 UI
- `lib/store.ts` — 게임 상태 머신 (뽑기 → 열기 → 카드 → 다음)
- `lib/sound.ts` — WebAudio 합성 효과음 (오디오 파일 없음)

효과음은 우상단 버튼으로 끌 수 있고, 진행 중에는 화면이 꺼지지 않아요(Wake Lock).
