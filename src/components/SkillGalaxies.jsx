import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { skillGalaxies } from '../data/portfolioData';

// ─── SINGLE GALAXY CLOUD (pure visual, no Html inside) ───────────
function SkillGalaxy({ data, show }) {
  const ref = useRef();

  const { positions, colors } = useMemo(() => {
    const COUNT = data.particleCount;
    const positions = new Float32Array(COUNT * 3);
    const colors    = new Float32Array(COUNT * 3);
    const colA = new THREE.Color(data.colorA);
    const colB = new THREE.Color(data.colorB);

    for (let i = 0; i < COUNT; i++) {
      const arms  = 2;
      const arm   = Math.floor(Math.random() * arms);
      const t     = Math.random();
      const angle = arm * Math.PI + t * Math.PI * 4;
      const r     = 5 + t * 55 + (Math.random() - 0.5) * 10;
      const spread = (1 - t) * 3 + 0.5;

      positions[i*3]   = Math.cos(angle) * r + (Math.random()-0.5)*spread;
      positions[i*3+1] = (Math.random()-0.5) * spread * 0.4;
      positions[i*3+2] = Math.sin(angle) * r + (Math.random()-0.5)*spread;

      const col = colA.clone().lerp(colB, t);
      colors[i*3]   = col.r;
      colors[i*3+1] = col.g;
      colors[i*3+2] = col.b;
    }
    return { positions, colors };
  }, [data]);

  useFrame(() => {
    if (ref.current) ref.current.rotation.y += data.rotationSpeed;
  });

  return (
    <group position={data.position} visible={show}>
      <points ref={ref}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" array={positions} itemSize={3} count={data.particleCount} />
          <bufferAttribute attach="attributes-color"    array={colors}    itemSize={3} count={data.particleCount} />
        </bufferGeometry>
        <pointsMaterial
          size={0.9}
          vertexColors
          transparent
          opacity={0.95}
          sizeAttenuation
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </group>
  );
}

// ─── SKILL GALAXIES CONTAINER ────────────────────────────────────
export default function SkillGalaxies({ filter }) {
  // Galaxies are visual decoration and should be visible at all times
  return (
    <>
      {skillGalaxies.map(g => (
        <SkillGalaxy key={g.id} data={g} show={true} />
      ))}
    </>
  );
}
