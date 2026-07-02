import { useRef, useMemo, useEffect, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { sunVertexShader, sunFragmentShader } from '../shaders/allShaders';
import { ownerInfo } from '../data/portfolioData';

// ─── SOLAR FLARE PARTICLES ───────────────────────────────────────
function SolarFlares() {
  const ref    = useRef();
  const COUNT  = 120;

  const { positions, velocities, offsets } = useMemo(() => {
    const positions  = new Float32Array(COUNT * 3);
    const velocities = new Float32Array(COUNT * 3);
    const offsets    = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      const phi   = Math.random() * Math.PI * 2;
      const theta = Math.acos(2 * Math.random() - 1);
      const r     = 18;
      positions[i*3]   = r * Math.sin(theta) * Math.cos(phi);
      positions[i*3+1] = r * Math.sin(theta) * Math.sin(phi);
      positions[i*3+2] = r * Math.cos(theta);
      const speed = 0.05 + Math.random() * 0.15;
      velocities[i*3]   = positions[i*3]   / r * speed;
      velocities[i*3+1] = positions[i*3+1] / r * speed;
      velocities[i*3+2] = positions[i*3+2] / r * speed;
      offsets[i] = Math.random() * Math.PI * 2;
    }
    return { positions, velocities, offsets };
  }, []);

  const posArray = useRef(positions.slice());

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    for (let i = 0; i < COUNT; i++) {
      const life = ((t * 0.3 + offsets[i]) % 1.0);
      const r0 = 18;
      const r1 = r0 + life * 20;
      posArray.current[i*3]   = velocities[i*3]   / (velocities[i*3]**2 + velocities[i*3+1]**2 + velocities[i*3+2]**2)**0.5 * r1;
      posArray.current[i*3+1] = velocities[i*3+1] / (velocities[i*3]**2 + velocities[i*3+1]**2 + velocities[i*3+2]**2)**0.5 * r1;
      posArray.current[i*3+2] = velocities[i*3+2] / (velocities[i*3]**2 + velocities[i*3+1]**2 + velocities[i*3+2]**2)**0.5 * r1;
    }
    if (ref.current) {
      ref.current.geometry.attributes.position.array = posArray.current;
      ref.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" array={posArray.current} itemSize={3} count={COUNT} />
      </bufferGeometry>
      <pointsMaterial
        size={1.2}
        color="#FFAA00"
        transparent
        opacity={0.8}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

// ─── HALO RING ────────────────────────────────────────────────────
function HaloRing({ radius, color, speed, opacity }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.material.opacity = opacity * (0.6 + 0.4 * Math.sin(clock.getElapsedTime() * speed));
    }
  });
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[radius, 32, 32]} />
      <meshBasicMaterial color={color} transparent opacity={opacity} side={THREE.BackSide} blending={THREE.AdditiveBlending} depthWrite={false} />
    </mesh>
  );
}

// ─── CENTRAL SUN / ABOUT ME ──────────────────────────────────────
export default function CentralSun({ activeProjectId, setActiveProjectId }) {
  const sunRef = useRef();
  const [hovered, setHovered] = useState(false);
  const { camera } = useThree();
  const selected = activeProjectId === 'about';

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
  }), []);

  useFrame(({ clock }) => {
    uniforms.uTime.value = clock.getElapsedTime();
    if (sunRef.current) sunRef.current.rotation.y += 0.002;
  });

  const prevActiveRef = useRef(null);

  // Handle zoom-in/out on selection
  useEffect(() => {
    if (activeProjectId === 'about') {
      gsap.to(camera.position, {
        x: 0,
        y: 4,
        z: 80,
        duration: 1.5,
        ease: 'power3.inOut'
      });
    } else if (activeProjectId === null && prevActiveRef.current === 'about') {
      gsap.to(camera.position, {
        x: 0,
        y: 80,
        z: 180,
        duration: 1.5,
        ease: 'power3.inOut'
      });
    }
    prevActiveRef.current = activeProjectId;
  }, [activeProjectId, camera]);

  const handleClick = (e) => {
    e.stopPropagation();
    setActiveProjectId('about');
  };

  return (
    <group position={[0, 0, 0]}>
      {/* Core Sun sphere */}
      <mesh
        ref={sunRef}
        onClick={handleClick}
        onPointerOver={() => { setHovered(true); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { setHovered(false); document.body.style.cursor = 'default'; }}
      >
        <sphereGeometry args={[18, 64, 64]} />
        <shaderMaterial
          vertexShader={sunVertexShader}
          fragmentShader={sunFragmentShader}
          uniforms={uniforms}
        />
      </mesh>

      {/* Layered halos — inner white, mid orange, outer red */}
      <HaloRing radius={20}  color="#FFFDE7" speed={1.8} opacity={0.12} />
      <HaloRing radius={24}  color="#FF8C00" speed={1.2} opacity={0.10} />
      <HaloRing radius={30}  color="#FF2200" speed={0.7} opacity={0.07} />

      {/* Solar flares */}
      <SolarFlares />

      {/* Floating Sun / About Me label */}
      {activeProjectId === null && (
        <Html center position={[0, 22, 0]} distanceFactor={140} style={{ pointerEvents: 'none' }}>
          <div style={{
            background: 'rgba(255, 140, 0, 0.18)',
            border: '1px solid rgba(255, 140, 0, 0.7)',
            borderRadius: 20,
            padding: '5px 14px',
            fontSize: '0.78rem',
            fontWeight: 800,
            fontFamily: '"Outfit", sans-serif',
            color: '#fff',
            textShadow: '0 0 10px rgba(255,140,0,0.8)',
            whiteSpace: 'nowrap',
            userSelect: 'none',
            backdropFilter: 'blur(8px)',
            letterSpacing: '0.06em',
            animation: hovered ? 'pulse 1s infinite alternate' : 'none',
          }}>
            ☀️ ABOUT ME
          </div>
        </Html>
      )}
    </group>
  );
}
