// WebAudio로 합성하는 효과음 — 오디오 파일 없이 동작

let ctx: AudioContext | null = null;
let noiseBuf: AudioBuffer | null = null;

function ac(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!ctx) {
      const AC =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(
  freq: number,
  dur: number,
  opts: { type?: OscillatorType; vol?: number; at?: number; slideTo?: number } = {}
) {
  const c = ac();
  if (!c) return;
  const { type = "sine", vol = 0.16, at = 0, slideTo } = opts;
  const t0 = c.currentTime + at;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur: number, opts: { vol?: number; at?: number; freq?: number } = {}) {
  const c = ac();
  if (!c) return;
  const { vol = 0.1, at = 0, freq = 1800 } = opts;
  if (!noiseBuf) {
    noiseBuf = c.createBuffer(1, c.sampleRate * 0.2, c.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  const t0 = c.currentTime + at;
  const src = c.createBufferSource();
  src.buffer = noiseBuf;
  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = freq;
  bp.Q.value = 1.4;
  const gain = c.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(bp).connect(gain).connect(c.destination);
  src.start(t0);
  src.stop(t0 + dur + 0.05);
}

export const sfx = {
  // 레버 딸깍
  click() {
    tone(950, 0.05, { type: "square", vol: 0.06 });
    tone(520, 0.09, { vol: 0.14, at: 0.03 });
  },
  // 캡슐 달그락
  rattle() {
    for (let i = 0; i < 7; i++) {
      noise(0.05, { at: 0.08 + i * 0.07, vol: 0.05 + (i % 3) * 0.015, freq: 1400 + (i % 4) * 500 });
    }
  },
  // 캡슐 착지 통통
  bounce() {
    tone(300, 0.09, { type: "triangle", vol: 0.12, slideTo: 180 });
  },
  // 캡슐 팡!
  pop() {
    noise(0.08, { vol: 0.16, freq: 2600 });
    tone(280, 0.14, { type: "triangle", vol: 0.2, slideTo: 900 });
  },
  // 질문 등장 짠~
  tada() {
    tone(659, 0.14, { type: "triangle", vol: 0.12 });
    tone(880, 0.18, { type: "triangle", vol: 0.12, at: 0.09 });
    tone(1174, 0.3, { type: "triangle", vol: 0.1, at: 0.18 });
  },
  // 단계 전환 팡파레
  fanfare() {
    tone(523, 0.14, { type: "triangle", vol: 0.11 });
    tone(659, 0.14, { type: "triangle", vol: 0.11, at: 0.1 });
    tone(784, 0.16, { type: "triangle", vol: 0.11, at: 0.2 });
    tone(1046, 0.4, { type: "triangle", vol: 0.12, at: 0.32 });
  },
};

export function buzz(pattern: number | number[]) {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    // 미지원 브라우저 무시
  }
}

let wakeLock: { release(): Promise<void> } | null = null;
export async function keepAwake() {
  try {
    const nav = navigator as Navigator & {
      wakeLock?: { request(type: "screen"): Promise<{ release(): Promise<void> }> };
    };
    if (!nav.wakeLock || wakeLock) return;
    wakeLock = await nav.wakeLock.request("screen");
    document.addEventListener("visibilitychange", async () => {
      if (document.visibilityState === "visible" && nav.wakeLock) {
        try {
          wakeLock = await nav.wakeLock.request("screen");
        } catch {
          /* noop */
        }
      }
    });
  } catch {
    // 화면 꺼짐 방지 미지원 시 무시
  }
}
