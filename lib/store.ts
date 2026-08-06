import { create } from "zustand";
import {
  T1_QUESTIONS,
  T2_QUESTIONS,
  shuffle,
  type Question,
  type StageId,
} from "./questions";
import { sfx, buzz, keepAwake } from "./sound";

// 머신 상태 흐름:
// idle → dispensing(레버+캡슐 배출) → capsule(탭 대기) → opening(팡!) → question(카드)
// 1탄 소진 → interlude(2탄 안내) → 2탄 반복 → end
export type Phase =
  | "idle"
  | "dispensing"
  | "capsule"
  | "opening"
  | "question"
  | "interlude"
  | "end";

interface GachaState {
  stage: StageId;
  phase: Phase;
  phaseAt: number; // 마지막 phase 전환 시각 (performance.now)
  openAt: number; // 캡슐 오픈 시각 — 컨페티 리마운트 키
  current: Question | null;
  qNum: number; // 현재 스테이지에서 몇 번째 질문인지 (1-base)
  total: number;
  remain: number; // 유리돔에 남은 캡슐 수
  drawnColors: string[];
  soundOn: boolean;
  dispense(): void;
  capsuleReady(): void;
  open(): void;
  next(): void;
  home(): void;
  startT2(): void;
  restart(): void;
  toggleSound(): void;
}

// 뽑기 큐 — 1탄은 무작위 셔플, 2탄은 원본 순서 그대로
let t1Queue: Question[] = shuffle(T1_QUESTIONS);
let t2Index = 0;

const now = () => (typeof performance !== "undefined" ? performance.now() : 0);

export const useGacha = create<GachaState>()((set, get) => ({
  stage: "t1",
  phase: "idle",
  phaseAt: 0,
  openAt: 0,
  current: null,
  qNum: 0,
  total: T1_QUESTIONS.length,
  remain: T1_QUESTIONS.length,
  drawnColors: [],
  soundOn: true,

  dispense() {
    const s = get();
    if (s.phase !== "idle" && s.phase !== "question") return;

    let q: Question | undefined;
    if (s.stage === "t1") {
      q = t1Queue.shift();
    } else {
      q = T2_QUESTIONS[t2Index];
      if (q) t2Index += 1;
    }
    // 큐가 비어 있으면 단계 전환으로 넘긴다 ("머신 보기"로 돌아온 마지막 질문 이후 등)
    if (!q) {
      if (s.stage === "t1") {
        if (s.soundOn) sfx.fanfare();
        set({ phase: "interlude", phaseAt: now() });
      } else {
        if (s.soundOn) sfx.fanfare();
        set({ phase: "end", phaseAt: now() });
      }
      return;
    }

    const remain = s.stage === "t1" ? t1Queue.length : T2_QUESTIONS.length - t2Index;
    if (s.soundOn) {
      sfx.click();
      sfx.rattle();
    }
    buzz(20);
    void keepAwake();
    set({
      phase: "dispensing",
      phaseAt: now(),
      current: q,
      qNum: s.total - remain,
      remain,
      drawnColors: [...s.drawnColors, q.color],
    });
  },

  capsuleReady() {
    if (get().phase !== "dispensing") return;
    set({ phase: "capsule", phaseAt: now() });
  },

  open() {
    const s = get();
    if (s.phase !== "capsule") return;
    if (s.soundOn) sfx.pop();
    buzz([12, 50, 24]);
    const t = now();
    set({ phase: "opening", phaseAt: t, openAt: t });
    setTimeout(() => {
      const cur = get();
      if (cur.phase !== "opening") return;
      if (cur.soundOn) sfx.tada();
      set({ phase: "question", phaseAt: now() });
    }, 420);
  },

  next() {
    const s = get();
    if (s.phase !== "question") return;
    if (s.remain === 0) {
      if (s.soundOn) sfx.fanfare();
      set({
        phase: s.stage === "t1" ? "interlude" : "end",
        phaseAt: now(),
      });
      return;
    }
    s.dispense();
  },

  home() {
    if (get().phase !== "question") return;
    set({ phase: "idle", phaseAt: now() });
  },

  startT2() {
    if (get().phase !== "interlude") return;
    t2Index = 0;
    set({
      stage: "t2",
      phase: "idle",
      phaseAt: now(),
      current: null,
      qNum: 0,
      total: T2_QUESTIONS.length,
      remain: T2_QUESTIONS.length,
      drawnColors: [],
    });
  },

  restart() {
    t1Queue = shuffle(T1_QUESTIONS);
    t2Index = 0;
    set({
      stage: "t1",
      phase: "idle",
      phaseAt: now(),
      current: null,
      qNum: 0,
      total: T1_QUESTIONS.length,
      remain: T1_QUESTIONS.length,
      drawnColors: [],
    });
  },

  toggleSound() {
    set((s) => ({ soundOn: !s.soundOn }));
  },
}));
