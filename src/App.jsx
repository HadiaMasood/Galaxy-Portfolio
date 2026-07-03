import { useState, Suspense, useRef, useCallback, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import SpaceBackground from './components/SpaceBackground';
import CentralSun from './components/CentralSun';
import PlanetSystem from './components/PlanetSystem';
import SkillGalaxies from './components/SkillGalaxies';
import Lighting from './components/Lighting';
import AboutMeModal from './components/AboutMeModal';
import { ownerInfo, skillGalaxies } from './data/portfolioData';

// ─── TOP HUD ──────────────────────────────────────────────────────
function TopHud({ onAboutClick, onSkillsClick, activeProjectId }) {
  const hideInfo = activeProjectId !== null;
  return (
    <div className="top-hud">
      {!hideInfo && <div className="hud-name">{ownerInfo.name}</div>}
      {!hideInfo && <div className="hud-title">{ownerInfo.title}</div>}
      <div className="hud-meta">
        <a href={ownerInfo.github} target="_blank" rel="noreferrer" className="hud-github">GitHub</a>
        <span className="hud-dot">·</span>
        <button
          onClick={onAboutClick}
          className="hud-about-btn"
          style={{
            background: 'none', border: 'none',
            color: '#00FFFF', fontWeight: 600, cursor: 'pointer',
            fontFamily: '"Inter", sans-serif', fontSize: '0.75rem', padding: 0,
            textShadow: '0 0 8px rgba(0,255,255,0.4)', transition: 'color 0.2s',
          }}
          onMouseOver={(e) => e.target.style.color = '#FF79C6'}
          onMouseOut={(e)  => e.target.style.color = '#00FFFF'}
        >
          About Me
        </button>
        <span className="hud-dot">·</span>
        <button
          onClick={onSkillsClick}
          className="hud-skills-btn"
          style={{
            background: 'none', border: 'none',
            color: '#FF79C6', fontWeight: 600, cursor: 'pointer',
            fontFamily: '"Inter", sans-serif', fontSize: '0.75rem', padding: 0,
            textShadow: '0 0 8px rgba(255,121,198,0.5)', transition: 'color 0.2s',
          }}
          onMouseOver={(e) => e.target.style.color = '#C084FC'}
          onMouseOut={(e)  => e.target.style.color = '#FF79C6'}
        >
          Skills
        </button>
      </div>
    </div>
  );
}

// ─── HINT LABEL ───────────────────────────────────────────────────
function HintLabel() {
  return (
    <div className="hint-label">
      <span className="hint-label-mouse">🖱 Drag to rotate · Scroll to zoom · Click planet to explore</span>
      <span className="hint-label-touch">👆 Drag to rotate · Pinch to zoom · Tap planet to explore</span>
    </div>
  );
}

// ─── SKILLS MODAL (centered, closeable) ──────────────────────────
function SkillsModal({ onClose }) {
  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(4,2,14,0.75)',
        backdropFilter: 'blur(18px)',
        WebkitBackdropFilter: 'blur(18px)',
        zIndex: 99999999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px 16px',
        animation: 'fadeInBackdrop 0.35s ease-out both',
      }}
    >
      {/* Inner card — stops click propagation */}
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          position: 'relative',
          background: 'rgba(7,4,20,0.95)',
          border: '1px solid rgba(255,121,198,0.25)',
          borderRadius: 24,
          padding: '32px 28px 28px',
          width: '100%',
          maxWidth: 680,
          maxHeight: '85vh',
          overflowY: 'auto',
          boxShadow: '0 0 60px rgba(255,121,198,0.15), 0 24px 80px rgba(0,0,0,0.9)',
          animation: 'scaleUpIn 0.4s cubic-bezier(0.16,1,0.3,1) both',
          scrollbarWidth: 'thin',
          scrollbarColor: 'rgba(255,121,198,0.3) transparent',
        }}
      >
        {/* X close button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute', top: 16, right: 16,
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.15)',
            borderRadius: '50%', width: 32, height: 32,
            color: 'rgba(255,255,255,0.7)', cursor: 'pointer',
            fontSize: '0.85rem', display: 'flex',
            alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.2s', fontFamily: '"Inter", sans-serif',
            zIndex: 10,
          }}
          onMouseOver={(e) => { e.currentTarget.style.background = 'rgba(255,80,80,0.25)'; e.currentTarget.style.borderColor = 'rgba(255,80,80,0.6)'; e.currentTarget.style.color = '#ff8080'; }}
          onMouseOut={(e)  => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)'; e.currentTarget.style.color = 'rgba(255,255,255,0.7)'; }}
        >✕</button>

        {/* Heading */}
        <div style={{
          fontFamily: '"Outfit", sans-serif',
          fontSize: '1.4rem', fontWeight: 900,
          background: 'linear-gradient(90deg, #FF79C6, #C084FC)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          textAlign: 'center', marginBottom: 24,
          letterSpacing: '0.04em',
          filter: 'drop-shadow(0 0 12px rgba(255,121,198,0.4))',
        }}>
          ✦ My Skills
        </div>

        {/* Galaxy cards grid — centered */}
        <div style={{
          display: 'flex', flexWrap: 'wrap',
          gap: 14, justifyContent: 'center',
        }}>
          {skillGalaxies.map(galaxy => (
            <div key={galaxy.id} style={{
              background: 'rgba(4,2,14,0.7)',
              backdropFilter: 'blur(12px)',
              border: `1px solid ${galaxy.colorA}44`,
              borderRadius: 16,
              padding: '14px 18px',
              minWidth: 155,
              boxShadow: `0 0 20px ${galaxy.colorA}18, 0 8px 28px rgba(0,0,0,0.6)`,
              flex: '1 1 155px',
              maxWidth: 220,
            }}>
              {/* Category label */}
              <div style={{
                fontSize: '0.68rem', fontWeight: 800,
                fontFamily: '"Inter", sans-serif',
                color: galaxy.colorA,
                textShadow: `0 0 10px ${galaxy.colorA}`,
                letterSpacing: '0.14em', textTransform: 'uppercase',
                marginBottom: 10, textAlign: 'center',
              }}>
                {galaxy.label}
              </div>
              {/* Skill pills */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, justifyContent: 'center' }}>
                {galaxy.skills.map(skill => (
                  <span key={skill} style={{
                    fontSize: '0.65rem', fontWeight: 600,
                    fontFamily: '"Inter", sans-serif',
                    color: '#fff',
                    background: `${galaxy.colorA}20`,
                    border: `1px solid ${galaxy.colorA}88`,
                    borderRadius: 20, padding: '4px 10px',
                    whiteSpace: 'nowrap',
                    textShadow: `0 0 6px ${galaxy.colorA}66`,
                  }}>{skill}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── APP ──────────────────────────────────────────────────────────
export default function App() {
  const [activeProjectId, setActiveProjectId] = useState(null);
  const [skillsOpen, setSkillsOpen]           = useState(false);

  // ── Global media state ──────────────────────────────────────────
  const [mediaMap, setMediaMap]   = useState({});
  const fileInputRef              = useRef(null);
  const pendingProjectId          = useRef(null);

  const requestMedia = useCallback((projectId) => {
    pendingProjectId.current = projectId;
    fileInputRef.current?.click();
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file || !pendingProjectId.current) return;
    const id = pendingProjectId.current;
    if (mediaMap[id]?.url) URL.revokeObjectURL(mediaMap[id].url);
    const url  = URL.createObjectURL(file);
    const type = file.type.startsWith('video/') ? 'video' : 'image';
    setMediaMap(prev => ({ ...prev, [id]: { url, type } }));
    e.target.value = '';
    pendingProjectId.current = null;
  };

  const removeMedia = useCallback((projectId) => {
    setMediaMap(prev => {
      if (prev[projectId]?.url) URL.revokeObjectURL(prev[projectId].url);
      const next = { ...prev };
      delete next[projectId];
      return next;
    });
  }, []);

  return (
    <div className="app-root">
      <TopHud
        onAboutClick={() => setActiveProjectId('about')}
        onSkillsClick={() => setSkillsOpen(true)}
        activeProjectId={activeProjectId}
      />
      <HintLabel />

      {/* About Me Modal */}
      {activeProjectId === 'about' && (
        <AboutMeModal onClose={() => setActiveProjectId(null)} />
      )}

      {/* Skills Modal — centered overlay with X button */}
      {skillsOpen && (
        <SkillsModal onClose={() => setSkillsOpen(false)} />
      )}

      {/* Hidden file input for media upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,video/mp4,video/webm,video/ogg"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />

      <Canvas
        id="universe-canvas"
        camera={{
          position: typeof window !== 'undefined' && window.innerWidth <= 480
            ? [0, 100, 260]
            : typeof window !== 'undefined' && window.innerWidth <= 768
            ? [0, 90, 210]
            : [0, 80, 180],
          fov: typeof window !== 'undefined' && window.innerWidth <= 480 ? 65 : 60,
          near: 0.1, far: 3000,
        }}
        gl={{ antialias: false, toneMapping: 3, toneMappingExposure: 1.2 }}
        style={{ background: '#020008' }}
      >
        <Suspense fallback={null}>
          <SpaceBackground />
          <CentralSun activeProjectId={activeProjectId} setActiveProjectId={setActiveProjectId} />
          <PlanetSystem
            filter="ALL"
            mediaMap={mediaMap}
            onRequestMedia={requestMedia}
            onRemoveMedia={removeMedia}
            activeProjectId={activeProjectId}
            setActiveProjectId={setActiveProjectId}
          />
          <SkillGalaxies filter="ALL" />
          <Lighting />

          <OrbitControls
            enablePan={true}
            minDistance={20}
            maxDistance={800}
            rotateSpeed={0.6}
            zoomSpeed={0.8}
            enableDamping
            dampingFactor={0.05}
            touches={{ ONE: 1, TWO: 2 }}
          />

          <EffectComposer disableNormalPass multisampling={0}>
            <Bloom
              luminanceThreshold={0.75}
              luminanceSmoothing={0.6}
              intensity={0.9}
              mipmapBlur
            />
          </EffectComposer>
        </Suspense>
      </Canvas>
    </div>
  );
}
