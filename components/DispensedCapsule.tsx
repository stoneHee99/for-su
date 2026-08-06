"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { useGacha } from "@/lib/store";
import { sfx } from "@/lib/sound";

const easeOutBack = (x: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
const lerp = THREE.MathUtils.lerp;

const R = 0.34; // 배출 캡슐 반지름
const REST = new THREE.Vector3(0, -0.3, 3.2); // 화면 앞 정지 위치

// 배출 타임라인(초): 레버 0~0.5 → 출구 등장 0.5~0.8 → 점프 0.8~1.55 → 착지 통통 1.55~1.95
export default function DispensedCapsule() {
  const phase = useGacha((s) => s.phase);
  const openAt = useGacha((s) => s.openAt);
  const color = useGacha((s) => s.current?.color) ?? "#FFC94B";
  const open = useGacha((s) => s.open);

  const rootRef = useRef<THREE.Group>(null);
  const topRef = useRef<THREE.Group>(null);
  const botRef = useRef<THREE.Group>(null);
  const readyFired = useRef(false);
  const bouncePlayed = useRef(false);

  useFrame((_, dt) => {
    const s = useGacha.getState();
    const g = rootRef.current;
    const top = topRef.current;
    const bot = botRef.current;
    if (!g || !top || !bot) return;

    const t = (performance.now() - s.phaseAt) / 1000;
    const visible =
      s.phase === "capsule" ||
      s.phase === "opening" ||
      (s.phase === "dispensing" && t >= 0.5);
    g.visible = visible;

    if (!visible) {
      readyFired.current = false;
      bouncePlayed.current = false;
      top.position.set(0, 0, 0);
      top.rotation.set(0, 0, 0);
      top.scale.setScalar(1);
      bot.position.set(0, 0, 0);
      bot.rotation.set(0, 0, 0);
      bot.scale.setScalar(1);
      return;
    }

    if (s.phase === "dispensing") {
      if (t < 0.8) {
        // 출구에서 스르륵 등장
        const k = Math.min(Math.max((t - 0.5) / 0.3, 0), 1);
        g.position.set(0, lerp(-1.05, -1.14, k), lerp(0.85, 1.35, k));
        g.scale.setScalar(easeOutBack(k) * 0.9 + 0.0001);
        g.rotation.set(k * 0.8, 0, 0);
      } else if (t < 1.55) {
        // 화면 앞으로 폴짝
        const k = Math.min((t - 0.8) / 0.75, 1);
        g.position.set(
          0,
          lerp(-1.14, REST.y, k) + Math.sin(Math.PI * k) * 1.35,
          lerp(1.35, REST.z, k)
        );
        g.scale.setScalar(lerp(0.9, 1, k));
        g.rotation.set(0.8 - k * Math.PI * 2.4, 0, k * 0.5);
      } else {
        // 착지 후 통통
        const k = Math.min((t - 1.55) / 0.4, 1);
        if (!bouncePlayed.current) {
          bouncePlayed.current = true;
          if (s.soundOn) sfx.bounce();
        }
        const hop = Math.abs(Math.sin(k * Math.PI * 2)) * 0.16 * (1 - k);
        g.position.set(0, REST.y + hop, REST.z);
        g.scale.set(1 + hop * 0.4, 1 - hop * 0.5, 1 + hop * 0.4);
        g.rotation.x += (-0.2 - g.rotation.x) * Math.min(1, dt * 8);
        g.rotation.z += (0 - g.rotation.z) * Math.min(1, dt * 8);
        if (t >= 1.98 && !readyFired.current) {
          readyFired.current = true;
          s.capsuleReady();
        }
      }
    } else if (s.phase === "capsule") {
      // 두둥실 떠서 탭 대기
      g.position.set(0, REST.y + Math.sin(t * 2.4) * 0.05, REST.z);
      g.rotation.y += dt * 0.9;
      g.rotation.x += (-0.15 - g.rotation.x) * Math.min(1, dt * 4);
      const pulse = 1 + Math.sin(t * 3.4) * 0.022;
      g.scale.setScalar(pulse);
    } else if (s.phase === "opening") {
      // 팡! 위아래 반쪽이 갈라진다
      const k = Math.min(t / 0.42, 1);
      const kk = k * k;
      top.position.set(0, kk * 2.4, -k * 0.7);
      top.rotation.x = -k * 2.6;
      top.scale.setScalar(1 - k * 0.35);
      bot.position.set(0, -kk * 1.9, k * 0.3);
      bot.rotation.x = k * 1.5;
      bot.scale.setScalar(1 - k * 0.35);
    }
  });

  return (
    <>
      <group
        ref={rootRef}
        visible={false}
        onClick={(e) => {
          e.stopPropagation();
          open();
        }}
      >
        {/* 위 반쪽 (컬러) */}
        <group ref={topRef}>
          <mesh>
            <sphereGeometry args={[R, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color={color} roughness={0.25} />
          </mesh>
          <mesh rotation-x={-Math.PI / 2}>
            <circleGeometry args={[R * 0.99, 28]} />
            <meshStandardMaterial color={color} side={THREE.DoubleSide} roughness={0.3} />
          </mesh>
        </group>
        {/* 아래 반쪽 (크림) */}
        <group ref={botRef}>
          <mesh>
            <sphereGeometry args={[R, 28, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
            <meshStandardMaterial color="#FFF8EC" roughness={0.32} />
          </mesh>
          <mesh rotation-x={-Math.PI / 2}>
            <circleGeometry args={[R * 0.99, 28]} />
            <meshStandardMaterial color="#F4E9D8" side={THREE.DoubleSide} roughness={0.35} />
          </mesh>
        </group>
        {/* 탭 판정 넓히는 투명 히트박스 */}
        <mesh visible={false}>
          <sphereGeometry args={[R * 2.2, 8, 8]} />
          <meshBasicMaterial transparent opacity={0} />
        </mesh>
      </group>

      {phase === "capsule" && (
        <Sparkles
          count={16}
          scale={[1.7, 1.7, 1.2]}
          size={3.2}
          speed={0.45}
          color="#FFD98A"
          position={[REST.x, REST.y + 0.15, REST.z - 0.2]}
        />
      )}

      {(phase === "opening" || phase === "question") && (
        <Confetti key={openAt} color={color} />
      )}
    </>
  );
}

const CONFETTI_PALETTE = ["#FFD98A", "#FF8FB1", "#5FD6B7", "#A392FF", "#FFFFFF", "#5EC4EC"];
const LIFE = 1.35;

function Confetti({ color }: { color: string }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const startRef = useRef<number | null>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const parts = useMemo(
    () =>
      Array.from({ length: 46 }, () => ({
        dir: new THREE.Vector3(
          (Math.random() - 0.5) * 2,
          Math.random() * 1.1 + 0.35,
          (Math.random() - 0.5) * 1.2
        ).normalize(),
        speed: 2 + Math.random() * 2.6,
        ax: Math.random() * Math.PI * 2,
        az: Math.random() * Math.PI * 2,
        av: (Math.random() - 0.5) * 14,
      })),
    []
  );

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    if (startRef.current === null) {
      startRef.current = state.clock.elapsedTime;
      const c = new THREE.Color();
      for (let i = 0; i < parts.length; i++) {
        c.set(i % 4 === 0 ? color : CONFETTI_PALETTE[i % CONFETTI_PALETTE.length]);
        mesh.setColorAt(i, c);
      }
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
    const t = state.clock.elapsedTime - startRef.current;
    if (t > LIFE) {
      mesh.visible = false;
      return;
    }
    const fade = Math.max(0, 1 - t / LIFE);
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      dummy.position.set(
        REST.x + p.dir.x * p.speed * t,
        REST.y + 0.1 + p.dir.y * p.speed * t - 3.4 * t * t,
        REST.z + p.dir.z * p.speed * t * 0.7
      );
      dummy.rotation.set(p.ax + p.av * t, 0, p.az + p.av * t * 0.7);
      dummy.scale.setScalar(fade);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, parts.length]} frustumCulled={false}>
      <boxGeometry args={[0.1, 0.1, 0.024]} />
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  );
}
