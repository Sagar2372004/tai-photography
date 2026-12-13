import { useRef } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion';
import './Tilt3D.css';

function canUseTilt3D() {
  if (typeof window === 'undefined') return false;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return finePointer && !reducedMotion;
}

/**
 * Lightweight GPU-accelerated 3D perspective tilt wrapper.
 * Automatically disables interactive tilt on touch devices and when
 * prefers-reduced-motion is enabled. Uses Framer Motion springs
 * without causing React re-renders on pointer move.
 */
export default function Tilt3D({
  children,
  className = '',
  maxTilt = 6,
  glareOpacity = 0.14,
  scaleOnHover = 1.015,
}) {
  const containerRef = useRef(null);
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const scale = useMotionValue(1);
  const glowX = useMotionValue(50);
  const glowY = useMotionValue(50);

  const springConfig = { stiffness: 210, damping: 24, mass: 0.6 };
  const smoothRotateX = useSpring(rotateX, springConfig);
  const smoothRotateY = useSpring(rotateY, springConfig);
  const smoothScale = useSpring(scale, { stiffness: 260, damping: 26 });

  const glareBg = useMotionTemplate`radial-gradient(circle at ${glowX}% ${glowY}%, rgba(232, 213, 163, ${glareOpacity}), rgba(212, 175, 55, 0.03) 38%, transparent 68%)`;

  const handleMouseMove = (event) => {
    if (!canUseTilt3D() || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;

    rotateX.set((0.5 - py) * maxTilt * 2);
    rotateY.set((px - 0.5) * maxTilt * 2);
    glowX.set(px * 100);
    glowY.set(py * 100);
    scale.set(scaleOnHover);
  };

  const handleMouseLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
    scale.set(1);
  };

  return (
    <div
      ref={containerRef}
      className={`tp-tilt-perspective ${className}`.trim()}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <motion.div
        className="tp-tilt-surface"
        style={{
          rotateX: smoothRotateX,
          rotateY: smoothRotateY,
          scale: smoothScale,
        }}
      >
        {children}
        <motion.div
          className="tp-tilt-glare"
          style={{ background: glareBg }}
          aria-hidden="true"
        />
      </motion.div>
    </div>
  );
}
