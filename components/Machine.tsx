"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { useGacha } from "@/lib/store";
import { T1_COLORS, T2_COLORS } from "@/lib/questions";

const easeOutBack = (x: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

// 위·아래 반구로 이루어진 캡슐 (위: 컬러, 아래: 크림)
export function CapsuleMesh({ color, r = 0.17 }: { color: string; r?: number }) {
  return (
    <group>
      <mesh>
        <sphereGeometry args={[r, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={color} roughness={0.28} />
      </mesh>
      <mesh>
        <sphereGeometry args={[r, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
        <meshStandardMaterial color="#FFF8EC" roughness={0.35} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2}>
        <circleGeometry args={[r * 0.99, 20]} />
        <meshStandardMaterial color="#F4E9D8" side={THREE.DoubleSide} roughness={0.4} />
      </mesh>
    </group>
  );
}

export default function Machine() {
  const rootRef = useRef<THREE.Group>(null);
  const knobRef = useRef<THREE.Group>(null);
  const innerRef = useRef<THREE.Group>(null);

  const stage = useGacha((s) => s.stage);
  const remain = useGacha((s) => s.remain);
  const dispense = useGacha((s) => s.dispense);

  // 유리돔 안 캡슐 자리 (최대 14개, 아래부터 차곡차곡)
  const slots = useMemo(() => {
    const arr: THREE.Vector3[] = [];
    const layers = [
      { y: 0.6, r: 0.48, n: 6 },
      { y: 0.63, r: 0, n: 1 },
      { y: 0.9, r: 0.4, n: 5 },
      { y: 1.16, r: 0.18, n: 2 },
    ];
    layers.forEach((L, li) => {
      for (let i = 0; i < L.n; i++) {
        const a = (i / Math.max(L.n, 1)) * Math.PI * 2 + li * 0.9;
        arr.push(new THREE.Vector3(Math.cos(a) * L.r, L.y, Math.sin(a) * L.r));
      }
    });
    return arr;
  }, []);

  const palette = stage === "t1" ? T1_COLORS : T2_COLORS;
  const shown = Math.min(remain, slots.length);

  useFrame((state, dt) => {
    const { phase, phaseAt } = useGacha.getState();
    const t = (performance.now() - phaseAt) / 1000;
    const root = rootRef.current;
    const knob = knobRef.current;
    const inner = innerRef.current;
    if (!root || !knob || !inner) return;

    // 레버 회전
    if (phase === "dispensing" && t < 0.55) {
      knob.rotation.z = -easeOutBack(Math.min(t / 0.5, 1)) * (Math.PI / 2);
    } else {
      knob.rotation.z += (0 - knob.rotation.z) * Math.min(1, dt * 5);
    }

    // 머신 흔들림
    if (phase === "dispensing" && t < 0.75) {
      const decay = 1 - t / 0.75;
      root.position.x = Math.sin(t * 52) * 0.028 * decay;
      root.rotation.z = Math.sin(t * 44) * 0.012 * decay;
    } else {
      root.position.x += (0 - root.position.x) * Math.min(1, dt * 6);
      root.rotation.z += (0 - root.rotation.z) * Math.min(1, dt * 6);
    }

    // 캡슐들 잘그락거리는 움직임
    const et = state.clock.elapsedTime;
    inner.children.forEach((child, i) => {
      const base = slots[i];
      if (!base) return;
      let jx = 0;
      let jy = Math.sin(et * 2 + i * 1.7) * 0.012;
      let jz = 0;
      if (phase === "dispensing" && t < 0.75) {
        const decay = 1 - t / 0.75;
        jx = Math.sin(t * 60 + i * 3.1) * 0.045 * decay;
        jy += Math.abs(Math.sin(t * 50 + i * 2.3)) * 0.06 * decay;
        jz = Math.cos(t * 55 + i * 1.9) * 0.045 * decay;
      }
      child.position.set(base.x + jx, base.y + jy, base.z + jz);
      child.rotation.y = i * 1.3 + Math.sin(et * 0.8 + i) * 0.15;
      child.rotation.x = Math.sin(et * 0.6 + i * 2) * 0.1;
    });
  });

  return (
    <group
      ref={rootRef}
      onClick={(e) => {
        e.stopPropagation();
        dispense();
      }}
    >
      {/* 몸통 */}
      <RoundedBox args={[2.15, 1.55, 1.5]} radius={0.16} smoothness={5} position={[0, -0.55, 0]}>
        <meshStandardMaterial color="#FF6157" roughness={0.32} />
      </RoundedBox>

      {/* 받침 발 */}
      <RoundedBox args={[0.5, 0.24, 1.34]} radius={0.09} smoothness={4} position={[-0.72, -1.42, 0]}>
        <meshStandardMaterial color="#57404A" roughness={0.5} />
      </RoundedBox>
      <RoundedBox args={[0.5, 0.24, 1.34]} radius={0.09} smoothness={4} position={[0.72, -1.42, 0]}>
        <meshStandardMaterial color="#57404A" roughness={0.5} />
      </RoundedBox>

      {/* 유리돔 받침 칼라 */}
      <mesh position={[0, 0.32, 0]}>
        <cylinderGeometry args={[0.95, 1.04, 0.22, 40]} />
        <meshStandardMaterial color="#FFF1DC" roughness={0.35} />
      </mesh>

      {/* 돔 안의 캡슐들 */}
      <group ref={innerRef}>
        {Array.from({ length: shown }).map((_, i) => (
          <group key={`${stage}-${i}`} position={slots[i].toArray()}>
            <CapsuleMesh color={palette[i % palette.length]} />
          </group>
        ))}
      </group>

      {/* 유리돔 */}
      <mesh position={[0, 1.05, 0]}>
        <sphereGeometry args={[1.05, 48, 32]} />
        <meshPhysicalMaterial
          color="#EAF7FF"
          transparent
          opacity={0.12}
          roughness={0.06}
          metalness={0}
          clearcoat={1}
          clearcoatRoughness={0.12}
          depthWrite={false}
        />
      </mesh>

      {/* 꼭지 장식 */}
      <mesh position={[0, 2.16, 0]}>
        <cylinderGeometry args={[0.28, 0.34, 0.18, 32]} />
        <meshStandardMaterial color="#FFF1DC" roughness={0.35} />
      </mesh>
      <mesh position={[0, 2.34, 0]}>
        <sphereGeometry args={[0.16, 20, 20]} />
        <meshStandardMaterial color="#FFC94B" roughness={0.3} />
      </mesh>

      {/* 레버 */}
      <group position={[0, -0.25, 0.78]}>
        <mesh rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.31, 0.31, 0.08, 32]} />
          <meshStandardMaterial color="#FFF1DC" roughness={0.35} />
        </mesh>
        <group ref={knobRef} position={[0, 0, 0.07]}>
          <mesh rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.24, 0.24, 0.09, 32]} />
            <meshStandardMaterial color="#FFC94B" roughness={0.3} />
          </mesh>
          <RoundedBox args={[0.46, 0.11, 0.09]} radius={0.04} smoothness={4} position={[0, 0, 0.05]}>
            <meshStandardMaterial color="#FF6157" roughness={0.3} />
          </RoundedBox>
        </group>
      </group>

      {/* 동전 투입구 */}
      <RoundedBox args={[0.3, 0.14, 0.06] as [number, number, number]} radius={0.03} smoothness={4} position={[0.64, -0.25, 0.76]}>
        <meshStandardMaterial color="#4A3038" roughness={0.5} />
      </RoundedBox>

      {/* 캡슐 출구 */}
      <RoundedBox args={[0.74, 0.52, 0.1]} radius={0.06} smoothness={4} position={[0, -0.98, 0.72]}>
        <meshStandardMaterial color="#4A3038" roughness={0.5} />
      </RoundedBox>
      <mesh position={[0, -0.98, 0.75]}>
        <boxGeometry args={[0.56, 0.36, 0.06]} />
        <meshStandardMaterial color="#241A20" roughness={0.7} />
      </mesh>
    </group>
  );
}
