"use client";

import { AnimatePresence, motion } from "motion/react";
import { useGacha } from "@/lib/store";
import { THEMES, T1_QUESTIONS, T2_QUESTIONS } from "@/lib/questions";

const spring = { type: "spring", stiffness: 330, damping: 24 } as const;

export default function Overlays() {
  const phase = useGacha((s) => s.phase);
  const current = useGacha((s) => s.current);

  return (
    <>
      <Header />
      <SoundButton />
      <AnimatePresence>{phase === "capsule" && <TapToOpen key="tap" />}</AnimatePresence>
      <Hud />
      <AnimatePresence>
        {phase === "question" && current && <QuestionCard key={current.id} />}
        {phase === "interlude" && <Interlude key="interlude" />}
        {phase === "end" && <Ending key="end" />}
      </AnimatePresence>
    </>
  );
}

function Header() {
  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-col items-center pt-[calc(env(safe-area-inset-top)+16px)]">
      <p className="text-[11px] font-bold tracking-[0.35em] text-[color:var(--ink-soft)]">
        한 폰으로 다같이
      </p>
      <h1 className="font-display text-[32px] leading-tight text-[color:var(--ink)]">
        나눔뽑기
      </h1>
    </header>
  );
}

function SoundButton() {
  const soundOn = useGacha((s) => s.soundOn);
  const toggleSound = useGacha((s) => s.toggleSound);
  return (
    <button
      onClick={toggleSound}
      aria-label={soundOn ? "효과음 끄기" : "효과음 켜기"}
      className="absolute right-4 top-[calc(env(safe-area-inset-top)+16px)] z-40 flex h-11 w-11 items-center justify-center rounded-full bg-white/75 text-lg shadow-md backdrop-blur transition active:scale-90"
    >
      {soundOn ? "🔊" : "🔕"}
    </button>
  );
}

function Hud() {
  const phase = useGacha((s) => s.phase);
  const stage = useGacha((s) => s.stage);
  const qNum = useGacha((s) => s.qNum);
  const total = useGacha((s) => s.total);
  const remain = useGacha((s) => s.remain);
  const drawnColors = useGacha((s) => s.drawnColors);
  const dispense = useGacha((s) => s.dispense);

  const theme = THEMES[stage];
  const visible = phase === "idle" || phase === "dispensing";
  const busy = phase === "dispensing";
  const label = busy
    ? "캡슐이 나와요…"
    : remain === 0 && qNum > 0
      ? stage === "t1"
        ? "2탄 열기!"
        : "마무리하기"
      : qNum === 0
        ? "첫 질문 뽑기!"
        : "질문 뽑기!";

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="hud"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.25 }}
          className="absolute inset-x-0 bottom-0 z-20 flex flex-col items-center gap-3 px-6 pb-[calc(env(safe-area-inset-bottom)+22px)]"
        >
          <div className="flex items-center gap-2 rounded-full bg-white/75 px-4 py-1.5 shadow-sm backdrop-blur">
            <span className="font-display text-[13px] text-[#FF6157]">{theme.no}</span>
            <span className="text-[13px] font-bold text-[color:var(--ink)]">{theme.title}</span>
          </div>

          <div className="flex items-center gap-[7px]">
            {Array.from({ length: total }).map((_, i) => (
              <span
                key={i}
                className="h-[9px] w-[9px] rounded-full border transition-colors duration-300"
                style={
                  i < qNum
                    ? { background: drawnColors[i], borderColor: "transparent" }
                    : { background: "rgba(255,255,255,0.55)", borderColor: "rgba(74,43,34,0.18)" }
                }
              />
            ))}
          </div>

          {qNum === 0 && !busy && (
            <p className="text-[13px] font-semibold text-[color:var(--ink-soft)]">
              캡슐 {total}개에 질문이 숨어 있어요 — {theme.sub}
            </p>
          )}

          <button
            onClick={dispense}
            disabled={busy}
            className="font-display mt-1 w-full max-w-[300px] rounded-full bg-gradient-to-b from-[#FF7A64] to-[#FF5A4E] py-4 text-[22px] text-white shadow-[0_12px_28px_-10px_rgba(232,72,62,0.65)] transition active:scale-95 disabled:opacity-70"
          >
            {label}
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function TapToOpen() {
  const open = useGacha((s) => s.open);
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onPointerDown={open}
      className="absolute inset-0 z-30 flex items-end justify-center pb-[16vh]"
    >
      <div className="animate-bounce-soft rounded-full bg-white/85 px-6 py-3 shadow-lg backdrop-blur">
        <span className="font-display text-[19px] text-[color:var(--ink)]">
          캡슐을 톡! 눌러서 열기 👆
        </span>
      </div>
    </motion.div>
  );
}

function QuestionCard() {
  const q = useGacha((s) => s.current)!;
  const stage = useGacha((s) => s.stage);
  const qNum = useGacha((s) => s.qNum);
  const total = useGacha((s) => s.total);
  const remain = useGacha((s) => s.remain);
  const next = useGacha((s) => s.next);
  const home = useGacha((s) => s.home);

  const theme = THEMES[stage];
  const isLast = remain === 0;
  const nextLabel = isLast ? (stage === "t1" ? "2탄 열기! ✨" : "나눔 마무리!") : "다음 뽑기!";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="absolute inset-0 z-40 flex items-center justify-center px-5"
    >
      <div className="absolute inset-0 bg-[rgba(255,240,220,0.55)] backdrop-blur-[7px]" />
      <motion.div
        initial={{ scale: 0.6, y: 46, rotate: -5, opacity: 0 }}
        animate={{ scale: 1, y: 0, rotate: 0, opacity: 1, transition: spring }}
        exit={{ scale: 0.92, y: 16, opacity: 0, transition: { duration: 0.16 } }}
        className="relative w-full max-w-sm rounded-[30px] bg-white px-6 pb-6 pt-10 shadow-[0_28px_70px_-20px_rgba(74,43,34,0.5)]"
      >
        {/* 캡슐 꼭지 장식 */}
        <div
          className="absolute -top-7 left-1/2 h-14 w-14 -translate-x-1/2 rounded-full border-4 border-white shadow-md"
          style={{ background: `linear-gradient(180deg, ${q.color} 50%, #FFF8EC 50%)` }}
        />

        <p className="text-center text-[11px] font-bold tracking-[0.25em] text-[color:var(--ink-soft)]">
          {theme.no} · {qNum}/{total}
        </p>
        <h2 className="font-display mt-1 break-keep text-center text-[21px] leading-snug text-[color:var(--ink)]">
          {theme.title}
        </h2>

        {q.kind === "balance" ? (
          <div className="mt-5 flex flex-col items-center gap-2.5">
            <div
              className="w-full break-keep rounded-2xl px-5 py-4 text-center text-[17px] font-bold leading-snug text-[color:var(--ink)]"
              style={{ background: `${q.color}24`, border: `2px solid ${q.color}66` }}
            >
              {q.a}
            </div>
            <div
              className="font-display z-10 -my-4 flex h-11 w-11 items-center justify-center rounded-full border-4 border-white text-[15px] text-white shadow"
              style={{ background: q.color }}
            >
              VS
            </div>
            <div
              className="w-full break-keep rounded-2xl px-5 py-4 text-center text-[17px] font-bold leading-snug text-[color:var(--ink)]"
              style={{ background: `${q.color}24`, border: `2px solid ${q.color}66` }}
            >
              {q.b}
            </div>
            <p className="mt-2 text-center text-[13px] font-semibold text-[color:var(--ink-soft)]">
              각자 하나를 고르고, 이유도 같이 나눠요
            </p>
          </div>
        ) : (
          <div className="mt-5">
            <p className="font-display break-keep text-center text-[22px] leading-[1.5] text-[color:var(--ink)]">
              {q.text}
            </p>
            <p className="mt-4 text-center text-[13px] font-semibold text-[color:var(--ink-soft)]">
              돌아가면서 나만의 대처법을 이야기해요
            </p>
          </div>
        )}

        <div className="mt-6 flex gap-3">
          <button
            onClick={home}
            className="flex-1 rounded-full border-2 border-[#EFE3D3] py-3.5 text-[15px] font-bold text-[color:var(--ink-soft)] transition active:scale-95"
          >
            머신 보기
          </button>
          <button
            onClick={next}
            className="font-display flex-[1.5] rounded-full bg-gradient-to-b from-[#FF7A64] to-[#FF5A4E] py-3.5 text-[18px] text-white shadow-[0_10px_24px_-10px_rgba(232,72,62,0.7)] transition active:scale-95"
          >
            {nextLabel}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function Interlude() {
  const startT2 = useGacha((s) => s.startT2);
  const t2 = THEMES.t2;
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="absolute inset-0 z-40 flex items-center justify-center px-6"
    >
      <div className="absolute inset-0 bg-[rgba(255,240,220,0.65)] backdrop-blur-[8px]" />
      <motion.div
        initial={{ scale: 0.7, y: 40, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1, transition: spring }}
        exit={{ scale: 0.92, opacity: 0, transition: { duration: 0.16 } }}
        className="relative w-full max-w-sm rounded-[30px] bg-white px-7 py-9 text-center shadow-[0_28px_70px_-20px_rgba(74,43,34,0.5)]"
      >
        <div className="text-[44px]">🎉</div>
        <h2 className="font-display mt-2 text-[26px] text-[color:var(--ink)]">1탄 완료!</h2>
        <p className="mt-3 text-[14px] font-semibold leading-relaxed text-[color:var(--ink-soft)]">
          머신에 새 캡슐 {T2_QUESTIONS.length}개를 채웠어요.
          <br />
          이번엔 질문이 <b className="text-[#FF6157]">순서대로</b> 나와요!
        </p>
        <div className="mt-5 rounded-2xl bg-[#FFF4E4] px-5 py-4">
          <p className="font-display text-[13px] text-[#FF9A3D]">{t2.no}</p>
          <p className="font-display mt-1 break-keep text-[20px] leading-snug text-[color:var(--ink)]">
            {t2.title}
          </p>
        </div>
        <button
          onClick={startT2}
          className="font-display mt-6 w-full rounded-full bg-gradient-to-b from-[#FFB338] to-[#FF9A3D] py-4 text-[20px] text-white shadow-[0_12px_28px_-10px_rgba(255,154,61,0.7)] transition active:scale-95"
        >
          2탄 시작!
        </button>
      </motion.div>
    </motion.div>
  );
}

function Ending() {
  const restart = useGacha((s) => s.restart);
  const totalCount = T1_QUESTIONS.length + T2_QUESTIONS.length;
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="absolute inset-0 z-40 flex items-center justify-center px-6"
    >
      <div className="absolute inset-0 bg-[rgba(255,240,220,0.65)] backdrop-blur-[8px]" />
      <motion.div
        initial={{ scale: 0.7, y: 40, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1, transition: spring }}
        exit={{ scale: 0.92, opacity: 0, transition: { duration: 0.16 } }}
        className="relative max-h-[85vh] w-full max-w-sm overflow-y-auto rounded-[30px] bg-white px-7 py-8 text-center shadow-[0_28px_70px_-20px_rgba(74,43,34,0.5)]"
      >
        <div className="text-[40px]">🧡</div>
        <h2 className="font-display mt-1 text-[24px] text-[color:var(--ink)]">
          오늘의 나눔, 여기까지!
        </h2>
        <p className="mt-1.5 text-[13px] font-semibold text-[color:var(--ink-soft)]">
          질문 {totalCount}개를 모두 나눴어요.
        </p>

        <div className="mt-5 rounded-2xl bg-[#FFF4E4] px-5 py-5 text-left">
          <p className="font-display text-center text-[13px] tracking-[0.3em] text-[#FF9A3D]">
            ─ 마지막 ─
          </p>
          <p className="font-display mt-2 break-keep text-center text-[18px] leading-[1.45] text-[color:var(--ink)]">
            우리가 함께 곧은 길로 가기 위해 실천할 수 있는 방안을 정해보고, 한 달 동안 해봅시다!
          </p>
          <p className="mt-3.5 text-center text-[12px] font-bold text-[#FF9A3D]">이런 것들 어때요?</p>
          <ul className="mt-1.5 space-y-1 text-[13px] font-semibold leading-relaxed text-[color:var(--ink-soft)]">
            <li className="break-keep">· 혼자 있는 청년에게 인사해보기</li>
            <li className="break-keep">· 예배 00분 도착해서 준비하기</li>
            <li className="break-keep">· 불편한 일이 있음에도 불평 먼저 하지 않기</li>
            <li className="break-keep">· 하루하루 감사한 일을 적어보기 …등등</li>
          </ul>
        </div>

        <button
          onClick={restart}
          className="font-display mt-6 w-full rounded-full bg-gradient-to-b from-[#FF7A64] to-[#FF5A4E] py-4 text-[20px] text-white shadow-[0_12px_28px_-10px_rgba(232,72,62,0.7)] transition active:scale-95"
        >
          처음부터 다시 뽑기
        </button>
      </motion.div>
    </motion.div>
  );
}
