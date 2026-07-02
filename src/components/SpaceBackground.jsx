import { Stars } from '@react-three/drei';

// ─── SPACE BACKGROUND ────────────────────────────────────────────
// Clean deep-space look with multi-layered star fields.
// The custom galaxy was removed — it caused oversized glowing
// particle flood at the bottom due to Bloom + edge-on tilt.
export default function SpaceBackground() {
  return (
    <>
      {/* Dense close stars */}
      <Stars radius={200} depth={60}  count={4000} factor={4} saturation={1} fade speed={0.5} />
      {/* Mid-range stars */}
      <Stars radius={350} depth={100} count={3000} factor={6} saturation={1} fade speed={0.3} />
      {/* Distant faint stars */}
      <Stars radius={500} depth={150} count={2000} factor={8} saturation={1} fade speed={0.1} />
    </>
  );
}
