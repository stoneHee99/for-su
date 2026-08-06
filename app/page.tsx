"use client";

import { useEffect } from "react";
import dynamic from "next/dynamic";
import Overlays from "@/components/Overlays";
import { useGacha } from "@/lib/store";

function Splash() {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
      <div
        className="animate-splash h-16 w-16 rounded-full border-4 border-white shadow-lg"
        style={{ background: "linear-gradient(180deg, #FF6157 50%, #FFF8EC 50%)" }}
      />
      <p className="font-display text-[18px] text-[color:var(--ink-soft)]">
        머신 준비 중…
      </p>
    </div>
  );
}

const Experience = dynamic(() => import("@/components/Experience"), {
  ssr: false,
  loading: () => <Splash />,
});

export default function Home() {
  useEffect(() => {
    if (process.env.NODE_ENV === "development") {
      (window as unknown as { __gacha?: typeof useGacha }).__gacha = useGacha;
    }
  }, []);

  return (
    <main className="fixed inset-0 overflow-hidden">
      <Experience />
      <Overlays />
    </main>
  );
}
