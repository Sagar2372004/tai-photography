import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { LUXURY_EASE } from '../../utils/animations';
import './CameraLens3D.css';

const FLOATING_REAL_SHOTS = [
  {
    id: 'wed',
    src: '/images/mr-hero-couple.webp',
    alt: 'लग्न समारंभ फोटो — ताई फोटोग्राफी',
    labelMr: 'लग्न समारंभ',
    labelEn: 'Wedding',
    className: 'tp-float-frame--top-left',
    delay: 0.34,
    depthZ: 42,
    depthScale: 1.04,
    parallaxPx: 15,
    orbitDuration: 6.8,
    orbitX: [0, 5, 0, -4, 0],
    orbitY: [0, -7, -2, 6, 0],
  },
  {
    id: 'bday',
    src: '/images/mr-celebration.webp',
    alt: 'वाढदिवस आणि बालपण — ताई फोटोग्राफी',
    labelMr: 'वाढदिवस',
    labelEn: 'Birthday',
    className: 'tp-float-frame--bottom-left',
    delay: 0.5,
    depthZ: 18,
    depthScale: 0.94,
    parallaxPx: 8,
    orbitDuration: 8.4,
    orbitX: [0, -4, 0, 5, 0],
    orbitY: [0, 6, 1, -6, 0],
  },
  {
    id: 'outdoor',
    src: '/images/mr-outdoor-rom.webp',
    alt: 'प्री-वेडिंग आणि आउटडोअर — ताई फोटोग्राफी',
    labelMr: 'प्री-वेडिंग',
    labelEn: 'Pre-Wedding',
    className: 'tp-float-frame--top-right',
    delay: 0.42,
    depthZ: 28,
    depthScale: 0.98,
    parallaxPx: 11,
    orbitDuration: 7.6,
    orbitX: [0, -5, 0, 4, 0],
    orbitY: [0, -6, 2, 7, 0],
  },
  {
    id: 'portrait',
    src: '/images/mr-saree-portrait.webp',
    alt: 'मराठी पोर्ट्रेट व मॉडेलिंग — ताई फोटोग्राफी',
    labelMr: 'पोर्ट्रेट',
    labelEn: 'Portrait',
    className: 'tp-float-frame--bottom-right',
    delay: 0.58,
    depthZ: 34,
    depthScale: 1.01,
    parallaxPx: 13,
    orbitDuration: 7.2,
    orbitX: [0, 4, 0, -5, 0],
    orbitY: [0, 7, -1, -6, 0],
  },
];

function useFineDesktopPointer() {
  const [fineDesktop, setFineDesktop] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(min-width: 768px) and (hover: hover) and (pointer: fine)').matches;
  });

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px) and (hover: hover) and (pointer: fine)');
    const update = () => setFineDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return fineDesktop;
}

function OrbitPhotoCard({
  shot,
  lang,
  activeX,
  activeY,
  enableParallax,
  prefersReduced,
}) {
  const cardRef = useRef(null);
  const [hovered, setHovered] = useState(false);

  // Differentiated depth-layer pointer parallax (active on fine desktop only)
  const shiftX = useTransform(
    activeX,
    [-1, 1],
    enableParallax ? [-shot.parallaxPx, shot.parallaxPx] : [0, 0]
  );
  const shiftY = useTransform(
    activeY,
    [-1, 1],
    enableParallax ? [-shot.parallaxPx * 0.75, shot.parallaxPx * 0.75] : [0, 0]
  );

  // Per-card hover tilt toward pointer
  const localX = useMotionValue(0);
  const localY = useMotionValue(0);
  const springLocalX = useSpring(localX, { stiffness: 240, damping: 20 });
  const springLocalY = useSpring(localY, { stiffness: 240, damping: 20 });
  const cardRotateY = useTransform(springLocalX, [-0.5, 0.5], [-11, 11]);
  const cardRotateX = useTransform(springLocalY, [-0.5, 0.5], [11, -11]);

  const handleCardMove = (event) => {
    if (!enableParallax || prefersReduced) return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect || !rect.width || !rect.height) return;
    localX.set((event.clientX - rect.left) / rect.width - 0.5);
    localY.set((event.clientY - rect.top) / rect.height - 0.5);
  };

  const handleCardEnter = () => {
    if (!enableParallax || prefersReduced) return;
    setHovered(true);
  };

  const handleCardLeave = () => {
    setHovered(false);
    localX.set(0);
    localY.set(0);
  };

  return (
    <motion.div
      ref={cardRef}
      className={`tp-float-frame tp-float-frame--card ${shot.className} ${
        hovered ? 'is-hovered' : ''
      }`}
      style={{
        x: shiftX,
        y: shiftY,
        rotateX: enableParallax && !prefersReduced ? cardRotateX : 0,
        rotateY: enableParallax && !prefersReduced ? cardRotateY : 0,
        transformPerspective: enableParallax ? 700 : undefined,
        '--card-z': enableParallax ? `${shot.depthZ}px` : '0px',
        '--card-scale': enableParallax ? shot.depthScale : 1,
      }}
      initial={
        prefersReduced
          ? { opacity: 1, y: 0, scale: 1 }
          : { opacity: 0, y: 24, scale: 0.88 }
      }
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.8, delay: shot.delay, ease: LUXURY_EASE }}
      onMouseMove={handleCardMove}
      onMouseEnter={handleCardEnter}
      onMouseLeave={handleCardLeave}
    >
      {/* Continuous orbital float wrapper separated from pointer/hover transforms */}
      <motion.div
        className="tp-float-frame__orbit"
        animate={
          prefersReduced
            ? { x: 0, y: 0 }
            : enableParallax
              ? { x: shot.orbitX, y: shot.orbitY }
              : { y: [0, -5, 0] }
        }
        transition={
          prefersReduced
            ? undefined
            : {
                duration: shot.orbitDuration,
                repeat: Infinity,
                ease: 'easeInOut',
              }
        }
      >
        <div className="tp-float-frame__inner">
          <img src={shot.src} alt={shot.alt} width={160} height={210} />
        </div>
        <span className="tp-float-frame__tag">
          {lang === 'mr' ? shot.labelMr : shot.labelEn}
        </span>
      </motion.div>
    </motion.div>
  );
}

/**
 * Interactive 3D Camera Lens & Orbiting Crisp Marathi Photography Frames showcase.
 */
export default function CameraLens3D({ lang = 'mr', pointerX = null, pointerY = null }) {
  const prefersReduced = useReducedMotion();
  const isFineDesktop = useFineDesktopPointer();

  const fallbackX = useMotionValue(0);
  const fallbackY = useMotionValue(0);
  const activeX = pointerX || fallbackX;
  const activeY = pointerY || fallbackY;

  const enableParallax = isFineDesktop && !prefersReduced;

  const lensShiftX = useTransform(
    activeX,
    [-1, 1],
    enableParallax ? [-11, 11] : [0, 0]
  );
  const lensShiftY = useTransform(
    activeY,
    [-1, 1],
    enableParallax ? [-8, 8] : [0, 0]
  );
  const lensRotateY = useTransform(
    activeX,
    [-1, 1],
    enableParallax ? [-9, 9] : [0, 0]
  );
  const lensRotateX = useTransform(
    activeY,
    [-1, 1],
    enableParallax ? [8, -8] : [0, 0]
  );

  return (
    <div className="tp-lens-stage" aria-hidden="true">
      {/* Desktop Pointer-Parallax Wrapper */}
      <motion.div
        className="tp-lens-parallax-wrap"
        style={{
          x: lensShiftX,
          y: lensShiftY,
          rotateX: lensRotateX,
          rotateY: lensRotateY,
        }}
      >
        {/* 3D Multi-Ring Camera Lens with Spring Rotation Entrance */}
        <motion.div
          className="tp-lens-rig"
          initial={
            prefersReduced
              ? { opacity: 1, scale: 1, rotateZ: 0, rotateY: 0 }
              : { opacity: 0, scale: 0.78, rotateZ: -38, rotateY: isFineDesktop ? -18 : 0 }
          }
          animate={{ opacity: 1, scale: 1, rotateZ: 0, rotateY: 0 }}
          transition={
            prefersReduced
              ? { duration: 0.01 }
              : {
                  type: 'spring',
                  stiffness: 112,
                  damping: 18,
                  mass: 0.9,
                  delay: 0.14,
                }
          }
        >
          <div className="tp-lens-barrel tp-lens-barrel--outer">
            <span className="tp-lens-markings">TAI OPTICS • 50MM F/1.2 • GAURAV PAWAR</span>
          </div>

          <div className="tp-lens-barrel tp-lens-barrel--gold">
            {/* SVG Gold Aperture Ring Draw-In Animation */}
            <svg className="tp-lens-aperture-svg" viewBox="0 0 100 100" aria-hidden="true">
              <motion.circle
                cx="50"
                cy="50"
                r="47"
                fill="none"
                stroke="rgba(232, 213, 163, 0.85)"
                strokeWidth="1.4"
                strokeLinecap="round"
                initial={
                  prefersReduced
                    ? { pathLength: 1, opacity: 0.9 }
                    : { pathLength: 0, opacity: 0 }
                }
                animate={{ pathLength: 1, opacity: 0.9 }}
                transition={
                  prefersReduced
                    ? { duration: 0.01 }
                    : {
                        pathLength: { duration: 1.05, delay: 0.24, ease: LUXURY_EASE },
                        opacity: { duration: 0.35, delay: 0.2 },
                      }
                }
              />
            </svg>
          </div>

          <div className="tp-lens-barrel tp-lens-barrel--mid" />

          <div className="tp-lens-glass">
            <motion.div
              className="tp-lens-blades"
              initial={prefersReduced ? { scale: 1, rotate: 0 } : { scale: 0.68, rotate: -26 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={
                prefersReduced
                  ? { duration: 0.01 }
                  : { type: 'spring', stiffness: 105, damping: 16, delay: 0.28 }
              }
            >
              {Array.from({ length: 7 }).map((_, idx) => (
                <span
                  key={idx}
                  className="tp-lens-blade"
                  style={{ '--blade-angle': `${idx * (360 / 7)}deg` }}
                />
              ))}
            </motion.div>
            <div className="tp-lens-core" />
            <div className="tp-lens-glint" />
          </div>
        </motion.div>
      </motion.div>

      {/* 4 Crisp Orbiting & Hover-Responsive 3D Photography Frames */}
      {FLOATING_REAL_SHOTS.map((shot) => (
        <OrbitPhotoCard
          key={shot.id}
          shot={shot}
          lang={lang}
          activeX={activeX}
          activeY={activeY}
          enableParallax={enableParallax}
          prefersReduced={prefersReduced}
        />
      ))}
    </div>
  );
}
