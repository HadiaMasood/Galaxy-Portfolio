import { useRef, useState, useCallback } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';

import Planet from './Planet';
import { tier1Projects, tier2Projects, tier3Projects } from '../data/portfolioData';

function getYouTubeId(url) {
  if (!url) return null;
  const match = url.trim().match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/))([A-Za-z0-9_-]{11})/);
  return match?.[1] || null;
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
  const id = watchMatch?.[1] || shortMatch?.[1];
  return id ? `https://www.youtube.com/embed/${id}?rel=0&modestbranding=1&playsinline=1&autoplay=1&mute=1` : null;
}

// ─── SHARED BEAUTIFUL PROJECT CARD ───────────────────────────────
function ProjectCard({ data, onClose, mediaUrl, mediaType, onAddMedia, onRemoveMedia }) {
  const glowColor = data.glowColor || data.color;
  const ytId = getYouTubeId(data.videoUrl);
  const ytThumb = ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : null;
  const ytLink  = ytId ? `https://www.youtube.com/watch?v=${ytId}` : null;
  const embedUrl = normalizeYouTubeEmbed(data.videoUrl);
  return (
    <div style={{
      width: 300,
      background: 'rgba(6,4,18,0.94)',
      backdropFilter: 'blur(24px)',
      border: `1px solid ${glowColor}55`,
      borderRadius: 18,
      fontFamily: '"Inter", sans-serif',
      boxShadow: `0 0 40px ${glowColor}33, 0 16px 60px rgba(0,0,0,0.9)`,
      overflow: 'hidden',
      animation: 'cardIn 0.35s cubic-bezier(0.16,1,0.3,1) both',
      maxHeight: '82vh',
      overflowY: 'auto',
      scrollbarWidth: 'thin',
      scrollbarColor: `${glowColor}55 transparent`,
    }}>
      {/* Coloured header */}
      <div style={{
        background: `linear-gradient(135deg, ${glowColor}44, ${glowColor}11)`,
        padding: '14px 16px 12px',
        borderBottom: `1px solid ${glowColor}22`,
        display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8,
      }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: '1rem', fontWeight: 800, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {data.name}
          </div>
          <div style={{ fontSize: '0.6rem', color: `${glowColor}cc`, textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: 3 }}>
            {data.subtitle}
          </div>
        </div>
        <button onClick={onClose} style={{
          flexShrink: 0,
          background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)',
          borderRadius: '50%', width: 26, height: 26, color: '#fff', cursor: 'pointer',
          fontSize: '0.65rem', display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>✕</button>
      </div>

      <div style={{ padding: '12px 14px 14px' }}>
        {embedUrl && (
          <div style={{ borderRadius: 10, overflow: 'hidden', marginBottom: 12, border: '1px solid rgba(255,255,255,0.1)', background: '#000' }}>
            <iframe
              src={embedUrl}
              title={`${data.name} preview`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              style={{ width: '100%', aspectRatio: '16 / 9', border: 0, display: 'block', background: '#000' }}
            />
          </div>
        )}

        {/* Media preview */}
        {!embedUrl && mediaUrl && (
          <div style={{ borderRadius: 10, overflow: 'hidden', marginBottom: 12, border: '1px solid rgba(255,255,255,0.1)', background: '#000' }}>
            {mediaType === 'video'
              ? <video
                  key={mediaUrl}
                  src={mediaUrl}
                  controls
                  muted
                  loop
                  playsInline
                  style={{ width: '100%', maxHeight: 200, display: 'block', objectFit: 'contain', background: '#000' }}
                />
              : <img src={mediaUrl} alt="preview" style={{ width: '100%', maxHeight: 200, display: 'block', objectFit: 'contain' }} />
            }
          </div>
        )}

        {/* Description */}
        <p style={{ fontSize: '0.74rem', color: 'rgba(255,255,255,0.72)', lineHeight: 1.65, margin: '0 0 12px' }}>
          {data.description}
        </p>

        {/* Tech badges */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 14 }}>
          {data.tech.map((t, i) => (
            <span key={t} style={{
              fontSize: '0.58rem', fontWeight: 600, padding: '3px 8px',
              borderRadius: 20, whiteSpace: 'nowrap',
              border: `1px solid ${data.techColors?.[i] || glowColor}`,
              color: data.techColors?.[i] || glowColor,
              background: `${data.techColors?.[i] || glowColor}15`,
            }}>{t}</span>
          ))}
        </div>

        {/* Action buttons */}
        <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
          {data.github && (
            <a href={data.github} target="_blank" rel="noreferrer" style={{
              display: 'inline-flex', alignItems: 'center', gap: 4,
              padding: '6px 13px', borderRadius: 30, textDecoration: 'none',
              fontSize: '0.68rem', fontWeight: 700,
              color: '#C084FC', border: '1px solid rgba(192,132,252,0.4)', background: 'rgba(192,132,252,0.08)',
            }}>⬡ GitHub</a>
          )}
          {data.liveUrl && (
            <a href={data.liveUrl} target="_blank" rel="noreferrer" style={{
              display: 'inline-flex', alignItems: 'center', gap: 4,
              padding: '6px 13px', borderRadius: 30, textDecoration: 'none',
              fontSize: '0.68rem', fontWeight: 700,
              color: '#00D4AA', border: '1px solid rgba(0,212,170,0.4)', background: 'rgba(0,212,170,0.08)',
            }}>↗ Live Site</a>
          )}
          {/* Add Media — triggers real DOM file input via callback */}
          {!data.permanentMedia && (
            <button
              onClick={onAddMedia}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 4,
                padding: '6px 13px', borderRadius: 30,
                fontSize: '0.68rem', fontWeight: 700, cursor: 'pointer',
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
  );
}

// ─── TIER 2 — ASTEROID PLANET ────────────────────────────────────
function AsteroidPlanet({ data, mediaMap, onRequestMedia, onRemoveMedia, activeProjectId, setActiveProjectId }) {
  const meshRef  = useRef();
  const groupRef = useRef();
  const [hovered, setHovered]   = useState(false);
  const showCard = activeProjectId === data.id;
  const angle = useRef(data.startAngle);
  const { camera } = useThree();

  const media = mediaMap?.[data.id];

  useFrame(() => {
    if (!showCard) angle.current += data.orbitSpeed * 0.4;
    if (groupRef.current) {
      const tilt = (data.orbitTilt * Math.PI) / 180;
      groupRef.current.position.set(
        Math.cos(angle.current) * data.orbitRadius,
        -Math.sin(angle.current) * data.orbitRadius * Math.sin(tilt),
        Math.sin(angle.current) * data.orbitRadius * Math.cos(tilt)
      );
    }
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.012;
      const s = hovered ? 1.25 : 1.0;
      meshRef.current.scale.lerp(new THREE.Vector3(s, s, s), 0.1);
    }
  });

  const handleClick = useCallback(() => {
    setActiveProjectId(data.id);
    if (!groupRef.current) return;
    const worldPos = new THREE.Vector3();
    groupRef.current.getWorldPosition(worldPos);
    const offset = worldPos.clone().normalize().multiplyScalar(55);
    gsap.to(camera.position, { x: worldPos.x + offset.x, y: worldPos.y + 8, z: worldPos.z + offset.z, duration: 1.5, ease: 'power3.inOut' });
  }, [camera, data.id, setActiveProjectId]);

  const handleClose = useCallback(() => {
    setActiveProjectId(null);
    gsap.to(camera.position, { x: 0, y: 80, z: 180, duration: 1.5, ease: 'power3.inOut' });
  }, [camera, setActiveProjectId]);

  return (
    <>
      <mesh rotation={[Math.PI / 2 + (data.orbitTilt * Math.PI / 180), 0, 0]}>
        <torusGeometry args={[data.orbitRadius, 0.12, 8, 100]} />
        <meshBasicMaterial color={data.glowColor} transparent opacity={0.2} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>

      <group ref={groupRef}>
        <mesh
          ref={meshRef}
          onPointerOver={() => { setHovered(true); document.body.style.cursor = 'pointer'; }}
          onPointerOut={() => { setHovered(false); document.body.style.cursor = 'default'; }}
          onClick={handleClick}
        >
          <sphereGeometry args={[data.planetRadius, 32, 32]} />
          <meshBasicMaterial color={data.primaryColor} />
        </mesh>

        <mesh scale={[data.planetRadius * 2.5, data.planetRadius * 2.5, data.planetRadius * 2.5]}>
          <sphereGeometry args={[1, 8, 8]} />
          <meshBasicMaterial color={data.glowColor} transparent opacity={0.12} side={THREE.BackSide} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>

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

        {showCard && (
          <Html center distanceFactor={80} prepend style={{ pointerEvents: 'auto', zIndex: 1000 }}>
            <ProjectCard
              data={data}
              onClose={handleClose}
              mediaUrl={media?.url}
              mediaType={media?.type}
              onAddMedia={() => onRequestMedia?.(data.id)}
              onRemoveMedia={() => onRemoveMedia?.(data.id)}
            />
          </Html>
        )}
      </group>
    </>
  );
}

// ─── TIER 3 — MINI MOON ──────────────────────────────────────────
function MiniMoon({ data, index, outerRadius, mediaMap, onRequestMedia, onRemoveMedia, activeProjectId, setActiveProjectId }) {
  const meshRef  = useRef();
  const groupRef = useRef();
  const [hovered, setHovered] = useState(false);
  const showCard = activeProjectId === data.id;
  const angle = useRef(data.startAngle);
  const { camera } = useThree();

  const media = mediaMap?.[data.id];
  const R = 9;

  useFrame(({ clock }) => {
    if (!showCard) {
      angle.current += 0.006;
    }
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      const a = angle.current;
      groupRef.current.position.set(
        Math.cos(a) * outerRadius,
        Math.sin(a * 0.5 + index) * 2,
        Math.sin(a) * outerRadius
      );
    }
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.012;
    }
  });

  const handleClick = useCallback(() => {
    setActiveProjectId(data.id);
    if (!groupRef.current) return;
    const worldPos = new THREE.Vector3();
    groupRef.current.getWorldPosition(worldPos);
    const offset = worldPos.clone().normalize().multiplyScalar(35);
    gsap.to(camera.position, { x: worldPos.x + offset.x, y: worldPos.y + 5, z: worldPos.z + offset.z, duration: 1.2, ease: 'power3.inOut' });
  }, [camera, data.id, setActiveProjectId]);

  const handleClose = useCallback(() => {
    setActiveProjectId(null);
    gsap.to(camera.position, { x: 0, y: 80, z: 180, duration: 1.2, ease: 'power3.inOut' });
  }, [camera, setActiveProjectId]);

  return (
    <group ref={groupRef}>
      <mesh
        ref={meshRef}
        onPointerOver={() => { setHovered(true); document.body.style.cursor = 'pointer'; }}
        onPointerOut={()  => { setHovered(false); document.body.style.cursor = 'default'; }}
        onClick={handleClick}
      >
        <sphereGeometry args={[R, 32, 32]} />
        <meshBasicMaterial color={data.color} />
      </mesh>

      {/* Inner bright core */}
      <mesh scale={[R * 0.6, R * 0.6, R * 0.6]}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.2} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>

      {/* Soft glow halo */}
      <mesh scale={[R * 1.5, R * 1.5, R * 1.5]}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshBasicMaterial
          color={data.color}
          transparent
          opacity={hovered ? 0.15 : 0.08}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Name label — only visible when no project/card is opened */}
      {activeProjectId === null && (
        <Html center position={[0, R + 7, 0]} distanceFactor={140} style={{ pointerEvents: 'none' }}>
          <div style={{
            background: `${data.color}28`,
            border: `1px solid ${data.color}99`,
            borderRadius: 20,
            padding: '4px 12px',
            fontSize: '0.72rem',
            fontWeight: 700,
            fontFamily: '"Inter", sans-serif',
            color: '#fff',
            textShadow: `0 0 8px ${data.color}`,
            whiteSpace: 'nowrap',
            userSelect: 'none',
            backdropFilter: 'blur(6px)',
          }}>
            {data.name}
          </div>
        </Html>
      )}

      {/* Info card */}
      {showCard && (
        <Html center distanceFactor={65} prepend style={{ pointerEvents: 'auto', zIndex: 1000 }}>
          <ProjectCard
            data={data}
            onClose={handleClose}
            mediaUrl={media?.url}
            mediaType={media?.type}
            onAddMedia={() => onRequestMedia?.(data.id)}
            onRemoveMedia={() => onRemoveMedia?.(data.id)}
          />
        </Html>
      )}
    </group>
  );
}

// ─── PLANET SYSTEM — MAIN EXPORT ─────────────────────────────────
export default function PlanetSystem({ filter, mediaMap, onRequestMedia, onRemoveMedia, activeProjectId, setActiveProjectId }) {
  const MINI_ORBIT = 125;

  return (
    <>
      {/* ── Tier 1: Major Planets ── */}
      {tier1Projects.map(p => (
        <Planet
          key={p.id}
          data={p}
          filter={filter}
          mediaMap={mediaMap}
          onRequestMedia={onRequestMedia}
          onRemoveMedia={onRemoveMedia}
          activeProjectId={activeProjectId}
          setActiveProjectId={setActiveProjectId}
        />
      ))}

      {/* ── Tier 2: Asteroid Planet ── */}
      {tier2Projects.map(p => (
        <AsteroidPlanet
          key={p.id}
          data={p}
          mediaMap={mediaMap}
          onRequestMedia={onRequestMedia}
          onRemoveMedia={onRemoveMedia}
          activeProjectId={activeProjectId}
          setActiveProjectId={setActiveProjectId}
        />
      ))}

      {/* ── Tier 3: Mini Moon orbit ring ── */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[MINI_ORBIT, 0.5, 8, 200]} />
        <meshBasicMaterial color="#9999ff" transparent opacity={0.18} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>

      {/* ── Tier 3: Mini Moons ── */}
      {tier3Projects.map((p, i) => (
        <MiniMoon
          key={p.id}
          data={p}
          index={i}
          outerRadius={MINI_ORBIT}
          mediaMap={mediaMap}
          onRequestMedia={onRequestMedia}
          onRemoveMedia={onRemoveMedia}
          activeProjectId={activeProjectId}
          setActiveProjectId={setActiveProjectId}
        />
      ))}
    </>
  );
}
