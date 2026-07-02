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

// ─── FILTER BAR ───────────────────────────────────────────────────
function FilterBar({ filter, setFilter }) {
  const filters = ['ALL', 'PROJECTS', 'SKILLS'];
  return (
    <div className="filter-bar">
      {filters.map(f => (
        <button
          key={f}
          id={`filter-${f.toLowerCase()}`}
          className={`filter-btn ${filter === f ? 'active' : ''}`}
          onClick={() => setFilter(f)}
        >
          {f}
        </button>
      ))}
    </div>
  );
}

// ─── TOP HUD ──────────────────────────────────────────────────────
function TopHud({ onAboutClick, activeProjectId }) {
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
            background: 'none',
            border: 'none',
            color: '#00FFFF',
            fontWeight: 600,
            cursor: 'pointer',
            fontFamily: '"Inter", sans-serif',
            fontSize: '0.75rem',
            padding: 0,
            textShadow: '0 0 8px rgba(0,255,255,0.4)',
            transition: 'color 0.2s',
          }}
          onMouseOver={(e) => e.target.style.color = '#FF79C6'}
          onMouseOut={(e) => e.target.style.color = '#00FFFF'}
        >
          About Me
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
// ─── SKILLS PANEL (fixed overlay — always same size, always readable) ───
function SkillsPanel({ visible }) {
  if (!visible) return null;
  return (
    <div
      className="skills-panel-wrap"
      style={{
        position: 'fixed',
        bottom: 70,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 50,
        display: 'flex',
        gap: 14,
        flexWrap: 'wrap',
        justifyContent: 'center',
        maxWidth: '96vw',
        pointerEvents: 'none',
        animation: 'cardIn 0.5s cubic-bezier(0.16,1,0.3,1) both',
      }}>
      {skillGalaxies.map(galaxy => (
        <div key={galaxy.id} className="skills-panel-card" style={{
          background: 'rgba(4,2,14,0.82)',
          backdropFilter: 'blur(18px)',
          border: `1px solid ${galaxy.colorA}55`,
          borderRadius: 16,
          padding: '12px 16px',
          minWidth: 160,
          boxShadow: `0 0 24px ${galaxy.colorA}22, 0 8px 32px rgba(0,0,0,0.7)`,
        }}>
          {/* Category heading */}
          <div style={{
            fontSize: '0.7rem',
            fontWeight: 800,
            fontFamily: '"Inter", sans-serif',
            color: galaxy.colorA,
            textShadow: `0 0 10px ${galaxy.colorA}`,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            marginBottom: 9,
            textAlign: 'center',
          }}>
            {galaxy.label}
          </div>
          {/* Skill pills */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, justifyContent: 'center' }}>
            {galaxy.skills.map(skill => (
              <span key={skill} style={{
                fontSize: '0.68rem',
                fontWeight: 600,
                fontFamily: '"Inter", sans-serif',
                color: '#fff',
                background: `${galaxy.colorA}22`,
                border: `1px solid ${galaxy.colorA}99`,
                borderRadius: 20,
                padding: '4px 11px',
                whiteSpace: 'nowrap',
                textShadow: `0 0 6px ${galaxy.colorA}88`,
              }}>{skill}</span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}




// ─── APP ──────────────────────────────────────────────────────────
export default function App() {
  const [filter, setFilter] = useState('ALL');
  const [activeProjectId, setActiveProjectId] = useState(null);

  // Mobile detection — skills panel hides on ALL filter for small screens
  const [isMobile, setIsMobile] = useState(() => window.innerWidth <= 600);
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 600);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // ── Global media state — lives OUTSIDE Canvas so file inputs work reliably ──
  // Map of projectId → { url, type }
  const [mediaMap, setMediaMap] = useState({});
  const fileInputRef = useRef(null);
  const pendingProjectId = useRef(null);

  // Called by planet cards when user wants to add media
  const requestMedia = useCallback((projectId) => {
    pendingProjectId.current = projectId;
    fileInputRef.current?.click();
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file || !pendingProjectId.current) return;
    const id = pendingProjectId.current;
    // Revoke previous URL for this project
    if (mediaMap[id]?.url) URL.revokeObjectURL(mediaMap[id].url);
    const url = URL.createObjectURL(file);
    const type = file.type.startsWith('video/') ? 'video' : 'image';
    setMediaMap(prev => ({ ...prev, [id]: { url, type } }));
    // Reset so same file can be re-selected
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
      <TopHud onAboutClick={() => setActiveProjectId('about')} activeProjectId={activeProjectId} />
      <HintLabel />

      {/* About Me HTML DOM Modal */}
      {activeProjectId === 'about' && (
        <AboutMeModal onClose={() => setActiveProjectId(null)} />
      )}

      {/* Real DOM file input — outside 3D canvas — 100% reliable */}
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
          near: 0.1,
          far: 3000,
        }}
        gl={{ antialias: false, toneMapping: 3, toneMappingExposure: 1.2 }}
        style={{ background: '#020008' }}
      >
        <Suspense fallback={null}>
          <SpaceBackground />
          <CentralSun activeProjectId={activeProjectId} setActiveProjectId={setActiveProjectId} />
          <PlanetSystem
            filter={filter}
            mediaMap={mediaMap}
            onRequestMedia={requestMedia}
            onRemoveMedia={removeMedia}
            activeProjectId={activeProjectId}
            setActiveProjectId={setActiveProjectId}
          />
          <SkillGalaxies filter={filter} />
          <Lighting />
          
          <OrbitControls
            enablePan={true}
            minDistance={20}
            maxDistance={800}
            rotateSpeed={0.6}
            zoomSpeed={0.8}
            enableDamping
            dampingFactor={0.05}
            touches={{
              ONE: 1,   // ONE finger → rotate (THREE.TOUCH.ROTATE = 1)
              TWO: 2,   // TWO fingers → dolly+pan (THREE.TOUCH.DOLLY_PAN = 2)
            }}
          />
          
          {/* Post-Processing — only bloom BRIGHT objects like sun/halos, NOT dim galaxy particles */}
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

      <FilterBar filter={filter} setFilter={setFilter} />

      {/* Skills panel — on desktop: ALL+SKILLS | on mobile: SKILLS only (filter btn always visible) */}
      <SkillsPanel visible={isMobile ? filter === 'SKILLS' : (filter === 'ALL' || filter === 'SKILLS')} />
    </div>
  );
}
