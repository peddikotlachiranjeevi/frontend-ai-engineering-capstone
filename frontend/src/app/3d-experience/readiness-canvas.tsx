"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";

type Props = {
  color: string;
  wireframe: boolean;
  pulse: boolean;
  onFps: (fps: number) => void;
};

function ReadinessObject({ color, wireframe, pulse, onFps }: Props) {
  const core = useRef<THREE.Group>(null);
  const orbit = useRef<THREE.Group>(null);
  const sample = useRef({ frames: 0, last: 0 });
  const frameTime = useRef(0);

  useFrame((_state, delta) => {
    frameTime.current += delta;
    if (core.current) {
      core.current.rotation.y += delta * (pulse ? 0.22 : 0.06);
      core.current.rotation.x =
        Math.sin(frameTime.current * 0.35) * 0.1;
    }

    if (orbit.current && pulse) {
      orbit.current.rotation.z += delta * 0.12;
    }

    sample.current.frames += 1;
    const elapsed = frameTime.current - sample.current.last;

    if (elapsed >= 1) {
      onFps(Math.round(sample.current.frames / elapsed));
      sample.current.frames = 0;
      sample.current.last = frameTime.current;
    }
  });

  return (
    <group>
      <group ref={core}>
        <mesh>
          <icosahedronGeometry args={[0.88, 2]} />
          <meshPhysicalMaterial
            color={color}
            metalness={0.72}
            roughness={0.24}
            clearcoat={0.9}
            wireframe={wireframe}
          />
        </mesh>

        <mesh scale={0.55}>
          <icosahedronGeometry args={[0.88, 1]} />
          <meshStandardMaterial
            color="#dce7ff"
            metalness={0.45}
            roughness={0.2}
            transparent
            opacity={0.24}
            wireframe
          />
        </mesh>

        <mesh>
          <torusGeometry args={[1.16, 0.018, 8, 64]} />
          <meshStandardMaterial color={color} metalness={0.8} roughness={0.28} />
        </mesh>
      </group>

      <group ref={orbit}>
        <mesh rotation={[Math.PI / 2.7, 0.2, 0.25]}>
          <torusGeometry args={[1.42, 0.012, 6, 72]} />
          <meshStandardMaterial
            color="#c7d5ff"
            metalness={0.7}
            roughness={0.3}
          />
        </mesh>
        <mesh position={[1.42, 0.03, 0]}>
          <sphereGeometry args={[0.075, 12, 12]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.2} />
        </mesh>
        <mesh position={[-1.05, 0.76, 0]}>
          <sphereGeometry args={[0.045, 10, 10]} />
          <meshStandardMaterial color="#eff4ff" emissive="#718cff" emissiveIntensity={0.7} />
        </mesh>
      </group>
    </group>
  );
}

export default function ReadinessCanvas(props: Props) {
  return (
    <Canvas
      camera={{ position: [0, 0, 4.4], fov: 43 }}
      frameloop={props.pulse ? "always" : "demand"}
      dpr={[1, 1.25]}
      gl={{
        antialias: false,
        alpha: false,
        powerPreference: "low-power",
      }}
      onCreated={({ gl }) => {
        gl.setClearColor("#0b1222", 1);
      }}
    >
      <ambientLight intensity={1.15} />
      <directionalLight position={[4, 5, 4]} intensity={2.1} />
      <pointLight position={[-3, -2, -3]} color="#657dff" intensity={14} />
      <ReadinessObject {...props} />
      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.08}
        enablePan={false}
        minDistance={2.7}
        maxDistance={6}
        rotateSpeed={0.7}
      />
    </Canvas>
  );
}