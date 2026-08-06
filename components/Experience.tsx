"use client";

import { Suspense } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Float, Lightformer } from "@react-three/drei";
import Machine, { CapsuleMesh } from "./Machine";
import DispensedCapsule from "./DispensedCapsule";
import { useGacha } from "@/lib/store";

// 화면 비율에 맞춰 머신이 항상 프레임에 들어오도록 카메라 거리 조절
function Rig() {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);

  useFrame((_, dt) => {
    const aspect = size.width / size.height;
    const halfTan = Math.tan((40 * Math.PI) / 360);
    const clamped = Math.min(Math.max(aspect, 0.36), 0.75);
    const baseZ = Math.max(7.9, 1.74 / (halfTan * clamped));

    const { phase } = useGacha.getState();
    const focus = phase === "capsule" || phase === "opening";
    const tz = focus ? baseZ * 0.93 : baseZ;
    const ty = focus ? -0.1 : 0.3;

    const d = Math.min(1, dt * 3.2);
    camera.position.z += (tz - camera.position.z) * d;
    camera.position.y += (ty - camera.position.y) * d;
    camera.position.x = 0;
    camera.lookAt(0, 0.05, 0);
  });
  return null;
}

// 배경에 둥둥 떠 있는 장식들
function Decor() {
  return (
    <group>
      <Float speed={1.4} rotationIntensity={0.5} floatIntensity={0.8}>
        <mesh position={[-1.95, 2.1, -2.6]} rotation={[0.5, 0.3, 0]}>
          <torusGeometry args={[0.32, 0.14, 16, 36]} />
          <meshStandardMaterial color="#FF8FB1" roughness={0.35} />
        </mesh>
      </Float>
      <Float speed={1.1} rotationIntensity={0.6} floatIntensity={0.7}>
        <mesh position={[2.1, 2.55, -3]} rotation={[0.4, 0.6, 0.2]}>
          <icosahedronGeometry args={[0.36, 0]} />
          <meshStandardMaterial color="#5FD6B7" roughness={0.4} flatShading />
        </mesh>
      </Float>
      <Float speed={1.6} rotationIntensity={0.4} floatIntensity={0.9}>
        <group position={[1.95, -0.75, -2.2]} rotation={[0.5, 0, 0.5]}>
          <CapsuleMesh color="#A392FF" r={0.26} />
        </group>
      </Float>
      <Float speed={1.8} rotationIntensity={0.3} floatIntensity={0.8}>
        <mesh position={[-1.85, -0.35, -2.4]}>
          <sphereGeometry args={[0.17, 20, 20]} />
          <meshStandardMaterial color="#FFC94B" roughness={0.3} />
        </mesh>
      </Float>
      <Float speed={1.2} rotationIntensity={0.4} floatIntensity={0.6}>
        <group position={[-2.3, 0.9, -3.2]} rotation={[0.2, 0.4, -0.4]}>
          <CapsuleMesh color="#5EC4EC" r={0.2} />
        </group>
      </Float>
    </group>
  );
}

export default function Experience() {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 0.3, 7.6], fov: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ position: "absolute", inset: 0 }}
    >
      <ambientLight intensity={0.85} />
      <directionalLight position={[4, 7, 6]} intensity={1.5} color="#FFF3E0" />
      <directionalLight position={[-6, 3, -3]} intensity={0.55} color="#CFE8FF" />
      <Suspense fallback={null}>
        <group position={[0, 0.15, 0]}>
          <Machine />
          <DispensedCapsule />
        </group>
        <Decor />
        <ContactShadows
          position={[0, -1.45, 0]}
          opacity={0.3}
          scale={9}
          blur={2.8}
          far={3.2}
          color="#8A4B34"
          frames={1}
        />
        <Environment resolution={64} frames={1}>
          <Lightformer intensity={1.5} position={[0, 4, 6]} scale={[7, 3, 1]} color="#FFFFFF" />
          <Lightformer
            intensity={0.8}
            position={[-5, 2, -3]}
            rotation-y={Math.PI / 2}
            scale={[5, 2, 1]}
            color="#FFE9CF"
          />
          <Lightformer
            intensity={0.6}
            position={[5, 0, 2]}
            rotation-y={-Math.PI / 2}
            scale={[4, 2, 1]}
            color="#DFF3FF"
          />
        </Environment>
      </Suspense>
      <Rig />
    </Canvas>
  );
}
