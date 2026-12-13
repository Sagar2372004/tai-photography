import { motion } from 'framer-motion';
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
    delay: 0.35,
  },
  {
    id: 'bday',
    src: '/images/mr-celebration.webp',
    alt: 'वाढदिवस आणि बालपण — ताई फोटोग्राफी',
    labelMr: 'वाढदिवस',
    labelEn: 'Birthday',
    className: 'tp-float-frame--bottom-left',
    delay: 0.5,
  },
  {
    id: 'outdoor',
    src: '/images/mr-outdoor-rom.webp',
    alt: 'प्री-वेडिंग आणि आउटडोअर — ताई फोटोग्राफी',
    labelMr: 'प्री-वेडिंग',
    labelEn: 'Pre-Wedding',
    className: 'tp-float-frame--top-right',
    delay: 0.42,
  },
  {
    id: 'portrait',
    src: '/images/mr-saree-portrait.webp',
    alt: 'मराठी पोर्ट्रेट व मॉडेलिंग — ताई फोटोग्राफी',
    labelMr: 'पोर्ट्रेट',
    labelEn: 'Portrait',
    className: 'tp-float-frame--bottom-right',
    delay: 0.58,
  },
];

/**
 * Interactive 4D Camera Lens & Floating Crisp Marathi Photography Frames showcase.
 */
export default function CameraLens3D({ lang = 'mr' }) {
  return (
    <div className="tp-lens-stage" aria-hidden="true">
      {/* 3D Multi-Ring Camera Lens */}
      <motion.div
        className="tp-lens-rig"
        initial={{ opacity: 0, scale: 0.88, rotateY: -14 }}
        animate={{ opacity: 1, scale: 1, rotateY: 0 }}
        transition={{ duration: 1.05, delay: 0.25, ease: LUXURY_EASE }}
      >
        <div className="tp-lens-barrel tp-lens-barrel--outer">
          <span className="tp-lens-markings">TAI OPTICS • 50MM F/1.2 • GAURAV PAWAR</span>
        </div>

        <div className="tp-lens-barrel tp-lens-barrel--gold" />
        <div className="tp-lens-barrel tp-lens-barrel--mid" />

        <div className="tp-lens-glass">
          <div className="tp-lens-blades">
            {Array.from({ length: 7 }).map((_, idx) => (
              <span
                key={idx}
                className="tp-lens-blade"
                style={{ '--blade-angle': `${idx * (360 / 7)}deg` }}
              />
            ))}
          </div>
          <div className="tp-lens-core" />
          <div className="tp-lens-glint" />
        </div>
      </motion.div>

      {/* 4 Crisp Floating 4D Photography Frames */}
      {FLOATING_REAL_SHOTS.map((shot) => (
        <motion.div
          key={shot.id}
          className={`tp-float-frame tp-float-frame--card ${shot.className}`}
          initial={{ opacity: 0, y: 20, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, delay: shot.delay, ease: LUXURY_EASE }}
        >
          <div className="tp-float-frame__inner">
            <img src={shot.src} alt={shot.alt} width={160} height={210} />
          </div>
          <span className="tp-float-frame__tag">
            {lang === 'mr' ? shot.labelMr : shot.labelEn}
          </span>
        </motion.div>
      ))}
    </div>
  );
}
