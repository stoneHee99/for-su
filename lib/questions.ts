// ─────────────────────────────────────────────────────────────
// 질문 데이터
// 1탄: 「내가 더 선호하는 것은?」 — 무작위 순서로 등장 (밸런스형)
// 2탄: 「그 상황에 나라면 어떻게 할 것인가?」 — 배열 순서 그대로 등장
// ─────────────────────────────────────────────────────────────

export type StageId = "t1" | "t2";

export interface BalanceQuestion {
  kind: "balance";
  id: string;
  a: string;
  b: string;
}

export interface OpenQuestion {
  kind: "open";
  id: string;
  text: string;
}

export type Question = (BalanceQuestion | OpenQuestion) & { color: string };

export const THEMES: Record<
  StageId,
  { no: string; title: string; sub: string; ordered: boolean }
> = {
  t1: {
    no: "1탄",
    title: "내가 더 선호하는 것은?",
    sub: "못 골라도 하나만! 다같이 이유도 나눠요",
    ordered: false,
  },
  t2: {
    no: "2탄",
    title: "그 상황에 나라면 어떻게 할 것인가?",
    sub: "진짜 그 상황이 온다면, 나의 선택은?",
    ordered: true,
  },
};

// 1탄 캡슐 색 (시원한 캔디 톤) / 2탄 캡슐 색 (따뜻한 톤)
export const T1_COLORS = ["#5EC4EC", "#5FD6B7", "#A392FF", "#FF8FB1", "#7FA8F8", "#FFC94B"];
export const T2_COLORS = ["#FFB338", "#FF8A5C", "#C989F2", "#4ED0C2", "#FF7E8A", "#F5C542"];

const balance = (i: number, a: string, b: string): Question => ({
  kind: "balance",
  id: `t1-${i}`,
  a,
  b,
  color: T1_COLORS[i % T1_COLORS.length],
});

const open = (i: number, text: string): Question => ({
  kind: "open",
  id: `t2-${i}`,
  text,
  color: T2_COLORS[i % T2_COLORS.length],
});

export const T1_QUESTIONS: Question[] = [
  balance(0, "청일점(홍일점)인 조 걸리기", "청일점(홍일점)이 있어서 챙겨줘야 하는 조 걸리기"),
  balance(1, "같은 조에서 나 빼고 모두 같은 성전", "같은 조에서 서로 모두 초면인 상황"),
  balance(2, "밥 시간 딜레이 되기", "딜레이로 인해 다음 프로그램 시간 줄어들기"),
  balance(3, "비오는 날씨", "덥고 쨍한 날씨"),
  balance(4, "극E 성향의 조장님 만나기", "극I 성향의 조장님 만나기"),
  balance(5, "교회 화장실 청소 및 분리수거 담당", "배식 및 설거지 담당"),
  balance(6, "수련회 기간동안 물 안먹기", "수련회 기간동안 간식 안먹기"),
  balance(7, "예배 30분 전에 와서 기도하기", "예배 끝나고 30분 기도하고 가기"),
  balance(8, "모르는 조원에게 먼저 말 걸기", "모르는 조원이 먼저 말 걸어주길 기다리기"),
  balance(9, "자유시간 3시간", "취침시간 3시간"),
  balance(10, "교회에서 매주 새로운 별명 생기기", "매주 새로운 별난 에피소드 생기기"),
  balance(11, "교회에서 가장 유명한 사람 되기", "교회에서 가장 섬김을 많이 하는 사람 되기"),
];

// 순서대로 나옵니다 (카드 제목이 "그 상황에 나라면 어떻게 할 것인가?"를 물으므로 본문은 상황만)
export const T2_QUESTIONS: Question[] = [
  open(0, "전날 야근하고 예배에 참여한 옆에 청년이 졸고 있는 상황"),
  open(1, "나의 동역자가 힘들어 보이는데, 말을 딱히 하지 않는 상황"),
  open(2, "조별 자유시간이나 쉬는 시간에 모여 앉아 이야기하는데, 지체 한 명이 구석에서 혼자 스마트폰만 보고 있는 상황"),
  open(3, "리더자가 급하게 나에게 조를 이끌어달라고 요청한 상황"),
  open(4, "수련회를(청년부를) 왜 가야하는지 물어본 청년이 있는 상황"),
];

export function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
