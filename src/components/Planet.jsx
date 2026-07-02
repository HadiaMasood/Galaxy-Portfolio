import { useRef, useState, useMemo, useCallback } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { shaderMap } from '../shaders/allShaders';

// ─── ORBIT PATH RING ─────────────────────────────────────────────
function OrbitRing({ radius, tilt, color }) {
  return (
    <mesh rotation={[Math.PI / 2 + tilt, 0, 0]}>
      <torusGeometry args={[radius, 0.18, 8, 120]} />
      <meshBasicMaterial color={color} transparent opacity={0.25} blending={THREE.AdditiveBlending} depthWrite={false} />
    </mesh>
  );
}

// ─── PLANET GLOW HALO ────────────────────────────────────────────
function GlowHalo({ color, scale = 1 }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (ref.current) {
      const pulse = 1 + 0.08 * Math.sin(clock.getElapsedTime() * 1.5);
      ref.current.scale.setScalar(scale * pulse);
    }
  });
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[1, 16, 16]} />
      <meshBasicMaterial color={color} transparent opacity={0.18} side={THREE.BackSide} blending={THREE.AdditiveBlending} depthWrite={false} />
    </mesh>
  );
}

// ─── PLANET RING (PayWallet) ──────────────────────────────────────
function PlanetRing({ color, planetRadius }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.z = clock.getElapsedTime() * 0.4;
  });
  return (
    <mesh ref={ref} rotation={[Math.PI / 2 - 0.5, 0, 0]}>
      <torusGeometry args={[planetRadius * 1.65, 0.5, 8, 60]} />
      <meshBasicMaterial color={color} transparent opacity={0.75} blending={THREE.AdditiveBlending} />
    </mesh>
  );
}

// ─── ORBITING MOON (Sidrabni) ─────────────────────────────────────
function OrbitingMoon({ planetRadius, color }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const r = planetRadius * 2.5;
    if (ref.current) {
      ref.current.position.x = Math.cos(t * 0.8) * r;
      ref.current.position.z = Math.sin(t * 0.8) * r;
      ref.current.position.y = Math.sin(t * 0.3) * 2;
    }
  });
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[1.8, 16, 16]} />
      <meshStandardMaterial color={color} roughness={0.9} metalness={0.1} />
    </mesh>
  );
}

// ─── HOVER BURST PARTICLES ────────────────────────────────────────
function BurstParticles({ color, active }) {
  const ref    = useRef();
  const COUNT  = 50;
  const phase  = useRef(0);
  const started = useRef(false);

  const { positions, velocities } = useMemo(() => {
    const positions  = new Float32Array(COUNT * 3);
    const velocities = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) {
      const phi   = Math.random() * Math.PI * 2;
      const theta = Math.acos(2 * Math.random() - 1);
      const speed = 0.3 + Math.random() * 0.7;
      velocities[i*3]   = speed * Math.sin(theta) * Math.cos(phi);
      velocities[i*3+1] = speed * Math.sin(theta) * Math.sin(phi);
      velocities[i*3+2] = speed * Math.cos(theta);
    }
    return { positions, velocities };
  }, []);

  const posArray = useRef(new Float32Array(positions));

  useFrame(() => {
    if (active && !started.current) {
      started.current = true;
      phase.current = 0;
    }
    if (!active) { started.current = false; phase.current = 0; }
    if (started.current) {
      phase.current += 0.04;
      for (let i = 0; i < COUNT; i++) {
        const life = Math.min(phase.current, 1.2);
        posArray.current[i*3]   = velocities[i*3]   * life * 15;
        posArray.current[i*3+1] = velocities[i*3+1] * life * 15;
        posArray.current[i*3+2] = velocities[i*3+2] * life * 15;
      }
      if (ref.current) {
        ref.current.geometry.attributes.position.needsUpdate = true;
      }
    }
  });

  if (!active) return null;
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" array={posArray.current} itemSize={3} count={COUNT} />
      </bufferGeometry>
      <pointsMaterial size={0.8} color={color} transparent opacity={0.9} blending={THREE.AdditiveBlending} depthWrite={false} />
    </points>
  );
}

function normalizeYouTubeEmbed(url) {
  if (!url) return null;
  const trimmed = url.trim();
  const embedMatch = trimmed.match(/(?:youtube(?:-nocookie)?\.com\/embed\/)([A-Za-z0-9_-]{11})/i);
  if (embedMatch?.[1]) {
    return `https://www.youtube.com/embed/${embedMatch[1]}?rel=0&modestbranding=1&playsinline=1&autoplay=1&mute=1`;
  }
  const watchMatch = trimmed.match(/[?&]v=([A-Za-z0-9_-]{11})/);
  const shortMatch = trimmed.match(/youtu\.be\/([A-Za-z0-9_-]{11})/i);
  const videoId = watchMatch?.[1] || shortMatch?.[1];
  if (videoId) {
    return `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1&playsinline=1&autoplay=1&mute=1`;
  }
  return null;
}

// ─── PROJECT INFO CARD (HTML overlay) ────────────────────────────
function InfoCard({ project, onClose, mediaUrl, mediaType, onAddMedia, onRemoveMedia }) {
  const glowColor = project.glowColor;
  const youtubeEmbed = normalizeYouTubeEmbed(project.videoUrl);
  const previewUrl = youtubeEmbed;

  return (
    <Html center distanceFactor={80} prepend style={{ pointerEvents: 'auto', zIndex: 1000 }}>
      <div style={{
        width: 'min(320px, 88vw)',
        background: 'rgba(6,4,18,0.94)',
        backdropFilter: 'blur(22px)',
        border: `1px solid ${glowColor}55`,
        borderRadius: 18,
        fontFamily: '"Inter", sans-serif',
        boxShadow: `0 0 40px ${glowColor}33, 0 16px 60px rgba(0,0,0,0.9)`,
        overflow: 'hidden',
        animation: 'cardIn 0.35s cubic-bezier(0.16,1,0.3,1) both',
        maxHeight: '85vh',
        overflowY: 'auto',
        scrollbarWidth: 'thin',
        scrollbarColor: `${glowColor}55 transparent`,
      }}>
        {/* Coloured header */}
        <div style={{
          background: `linear-gradient(135deg, ${glowColor}44, ${glowColor}11)`,
          padding: '14px 16px 12px',
          borderBottom: `1px solid ${glowColor}33`,
          display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8,
        }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{project.name}</div>
            <div style={{ fontSize: '0.6rem', color: `${glowColor}cc`, textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: 3 }}>{project.subtitle}</div>
          </div>
          <button onClick={onClose} style={{
            flexShrink: 0,
            background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)',
            borderRadius: '50%', width: 26, height: 26, color: '#fff', cursor: 'pointer',
            fontSize: '0.65rem', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>✕</button>
        </div>

        <div style={{ padding: '12px 14px 14px' }}>
          {/* YouTube embed preview only */}
          {previewUrl && (
            <div style={{ position: 'relative', borderRadius: 10, overflow: 'hidden', marginBottom: 12, border: '1px solid rgba(255,255,255,0.08)', background: '#000' }}>
              <iframe
                src={previewUrl}
                title={`${project.name} preview`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                style={{ width: '100%', aspectRatio: '16 / 9', border: 0, display: 'block', background: '#000' }}
              />
            </div>
          )}

          {/* Media */}
          {!previewUrl && mediaUrl && (
            <div style={{ position: 'relative', borderRadius: 10, overflow: 'hidden', marginBottom: 12, border: '1px solid rgba(255,255,255,0.08)', background: '#000' }}>
              {mediaType === 'video'
                ? <video key={mediaUrl} src={mediaUrl} autoPlay controls muted loop playsInline style={{ width: '100%', maxHeight: 200, display: 'block', objectFit: 'contain', background: '#000' }} />
                : <img src={mediaUrl} alt="preview" style={{ width: '100%', maxHeight: 200, display: 'block', objectFit: 'contain' }} />
              }
              {/* Only show remove button if media is not permanent */}
              {!project.permanentMedia && (
                <button onClick={onRemoveMedia} style={{
                  position: 'absolute', top: 6, right: 6, background: 'rgba(0,0,0,0.75)',
                  border: 'none', borderRadius: '50%', width: 22, height: 22,
                  color: '#fff', cursor: 'pointer', fontSize: '0.65rem',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>✕</button>
              )}
            </div>
          )}

          <p style={{ fontSize: '0.76rem', color: 'rgba(255,255,255,0.72)', lineHeight: 1.6, margin: '0 0 12px' }}>{project.description}</p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 14 }}>
            {project.tech.map((t, i) => (
              <span key={t} style={{
                fontSize: '0.58rem', fontWeight: 600, padding: '3px 8px', borderRadius: 20,
                border: `1px solid ${project.techColors?.[i] || glowColor}`,
                color: project.techColors?.[i] || glowColor,
                background: `${project.techColors?.[i] || glowColor}15`,
                whiteSpace: 'nowrap',
              }}>{t}</span>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
            {project.github && (
              <a href={project.github} target="_blank" rel="noreferrer" style={{
                display: 'inline-flex', alignItems: 'center', gap: 4, padding: '6px 13px',
                borderRadius: 30, textDecoration: 'none', fontSize: '0.68rem', fontWeight: 700,
                color: '#C084FC', border: '1px solid rgba(192,132,252,0.4)', background: 'rgba(192,132,252,0.08)',
              }}>⬡ GitHub</a>
            )}
            {project.liveUrl && (
              <a href={project.liveUrl} target="_blank" rel="noreferrer" style={{
                display: 'inline-flex', alignItems: 'center', gap: 4, padding: '6px 13px',
                borderRadius: 30, textDecoration: 'none', fontSize: '0.68rem', fontWeight: 700,
                color: '#00D4AA', border: '1px solid rgba(0,212,170,0.4)', background: 'rgba(0,212,170,0.08)',
              }}>↗ Live Site</a>
            )}
            {/* Add/Change Media button — hidden for projects with permanent media */}
            {!project.permanentMedia && (
              <button
                onClick={onAddMedia}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 4, padding: '6px 13px',
                  borderRadius: 30, fontSize: '0.68rem', fontWeight: 700, cursor: 'pointer',
                  color: '#FBBF24', border: '1px solid rgba(251,191,36,0.4)', background: 'rgba(251,191,36,0.08)',
                  fontFamily: '"Inter", sans-serif',
                }}
              >
                📷 {mediaUrl ? 'Change' : 'Add Media'}
              </button>
            )}
          </div>
        </div>
      </div>
    </Html>
  );
}

// ─── MAIN PLANET COMPONENT ───────────────────────────────────
export default function Planet({ data, filter, mediaMap, onRequestMedia, onRemoveMedia, activeProjectId, setActiveProjectId }) {
  const meshRef      = useRef();
  const groupRef     = useRef();
  const [hovered, setHovered]     = useState(false);
  const selected = activeProjectId === data.id;
  const showCard = activeProjectId === data.id;
  const { camera }   = useThree();
  const targetScale  = useRef(1);
  const currentAngle = useRef(data.startAngle);

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
  }), []);

  const shader = shaderMap[data.shaderType] || shaderMap.water;
  const media = mediaMap?.[data.id];

  // Orbital position update
  useFrame(({ clock }) => {
    uniforms.uTime.value = clock.getElapsedTime();
    if (!selected) {
      currentAngle.current += data.orbitSpeed * 0.15;
    }
    if (groupRef.current) {
      const tiltRad = (data.orbitTilt * Math.PI) / 180;
      const x = Math.cos(currentAngle.current) * data.orbitRadius;
      const z = Math.sin(currentAngle.current) * data.orbitRadius * Math.cos(tiltRad);
      const y = -Math.sin(currentAngle.current) * data.orbitRadius * Math.sin(tiltRad);
      groupRef.current.position.set(x, y, z);
    }
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.015;
      const s = hovered ? 1.3 : 1.0;
      targetScale.current += (s - targetScale.current) * 0.08;
      meshRef.current.scale.setScalar(targetScale.current);
    }

    // dim if filtered
    if (groupRef.current) {
      const show = filter === 'ALL' || filter === 'PROJECTS';
      groupRef.current.traverse(obj => {
        if (obj.material) obj.material.opacity = show ? (obj.material.opacity || 1) : 0.08;
      });
    }
  });

  const handleClick = useCallback(() => {
    if (!groupRef.current) return;
    setActiveProjectId(data.id);

    const worldPos = new THREE.Vector3();
    groupRef.current.getWorldPosition(worldPos);
    const offset = worldPos.clone().normalize().multiplyScalar(data.planetRadius * 4.5 + 20);
    const camTarget = worldPos.clone().add(offset);

    gsap.to(camera.position, {
      x: camTarget.x, y: camTarget.y + 2, z: camTarget.z,
      duration: 1.5,
      ease: 'power3.inOut',
    });

    // Spin planet
    if (meshRef.current) {
      gsap.to(meshRef.current.rotation, {
        y: meshRef.current.rotation.y + Math.PI * 4,
        duration: 2.5,
        ease: 'power2.out',
      });
    }
  }, [camera, data, setActiveProjectId]);

  const handleClose = useCallback(() => {
    setActiveProjectId(null);
    // Return camera to original position — same as Tier 2 & Tier 3
    gsap.to(camera.position, { x: 0, y: 80, z: 180, duration: 1.5, ease: 'power3.inOut' });
  }, [camera, setActiveProjectId]);

  return (
    <>
      {/* Orbit ring stays at world origin, tilted */}
      <OrbitRing radius={data.orbitRadius} tilt={(data.orbitTilt * Math.PI) / 180} color={data.glowColor} />

      <group ref={groupRef}>
        {/* Glow halo */}
        <group scale={[data.planetRadius * 2.5, data.planetRadius * 2.5, data.planetRadius * 2.5]}>
          <GlowHalo color={data.glowColor} scale={hovered ? 1.6 : 1.0} />
        </group>

        {/* Planet sphere with shader */}
        <mesh
          ref={meshRef}
          onPointerOver={() => { setHovered(true); document.body.style.cursor = 'pointer'; }}
          onPointerOut={() => { setHovered(false); document.body.style.cursor = 'default'; }}
          onClick={handleClick}
        >
          <sphereGeometry args={[data.planetRadius, 64, 64]} />
          <shaderMaterial
            vertexShader={shader.vertex}
            fragmentShader={shader.fragment}
            uniforms={uniforms}
          />
        </mesh>

        {/* Special features */}
        {data.specialFeature === 'ring' && (
          <PlanetRing color={data.ringColor} planetRadius={data.planetRadius} />
        )}
        {data.specialFeature === 'moon' && (
          <OrbitingMoon planetRadius={data.planetRadius} color={data.moonColor} />
        )}

        {/* Floating name label — only visible when no project/card is opened */}
        {activeProjectId === null && (
          <Html center position={[0, data.planetRadius + 6, 0]} distanceFactor={120} style={{ pointerEvents: 'none' }}>
            <div style={{
              background: `${data.glowColor}28`,
              border: `1px solid ${data.glowColor}99`,
              borderRadius: 20,
              padding: '4px 12px',
              fontSize: '0.72rem',
              fontWeight: 700,
              fontFamily: '"Inter", sans-serif',
              color: '#fff',
              textShadow: `0 0 8px ${data.glowColor}`,
              whiteSpace: 'nowrap',
              userSelect: 'none',
              backdropFilter: 'blur(6px)',
              letterSpacing: '0.04em',
            }}>
              {data.name}
            </div>
          </Html>
        )}

        {/* Hover burst */}
        <BurstParticles color={data.glowColor} active={hovered} />

        {/* Info card */}
        {showCard && (
          <InfoCard
            project={data}
            onClose={handleClose}
            mediaUrl={media?.url}
            mediaType={media?.type}
            onAddMedia={() => onRequestMedia?.(data.id)}
            onRemoveMedia={() => onRemoveMedia?.(data.id)}
          />
        )}
      </group>
    </>
  );
}
