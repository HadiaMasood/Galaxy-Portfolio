import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function OrbitingSpotLight({ color, radius, height, speed, offset }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * speed + offset;
    if (ref.current) {
      ref.current.position.set(
        Math.cos(t) * radius,
        height,
        Math.sin(t) * radius,
      );
      ref.current.target.position.set(0, 0, 0);
      ref.current.target.updateMatrixWorld();
    }
  });
  return <spotLight ref={ref} color={color} intensity={80} distance={700} angle={0.5} penumbra={0.8} castShadow={false} />;
}

export default function Lighting() {
  return (
    <>
      <ambientLight color="#fff8f0" intensity={0.35} />
      <pointLight position={[0, 0, 0]} color="#FFF5E0" intensity={4} distance={900} decay={1.5} />

      {/* 4 colored orbiting spot lights at corners */}
      <OrbitingSpotLight color="#9D4EDD" radius={350} height={120}  speed={0.08}  offset={0} />
      <OrbitingSpotLight color="#00D4AA" radius={350} height={-80}  speed={0.065} offset={Math.PI * 0.5} />
      <OrbitingSpotLight color="#FF79C6" radius={300} height={100}  speed={0.07}  offset={Math.PI} />
      <OrbitingSpotLight color="#3B82F6" radius={320} height={-100} speed={0.055} offset={Math.PI * 1.5} />
    </>
  );
}
