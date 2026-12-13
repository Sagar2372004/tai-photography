import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Camera } from 'lucide-react';
import BrandLogo from '../BrandLogo/BrandLogo';
import GoldenParticles from '../GoldenParticles/GoldenParticles';
import { useLanguage } from '../../context/useLanguage';
import { LUXURY_EASE } from '../../utils/animations';
import './Loader.css';

const INTRO_DURATION_MS = 4600;

export default function Loader({ isOpen, runId = 0, onComplete }) {
  const { lang } = useLanguage();
  const [isCompactViewport, setIsCompactViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsCompactViewport(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const finishIntro = useCallback(() => {
    onComplete?.();
  }, [onComplete]);

  // Auto-finish smoothly so visitors never wait too long
  useEffect(() => {
    if (!isOpen) return undefined;

    const timer = window.setTimeout(() => {
      finishIntro();
    }, INTRO_DURATION_MS);

    return () => window.clearTimeout(timer);
  }, [isOpen, runId, finishIntro]);

  // Allow Escape key to skip intro immediately
  useEffect(() => {
    if (!isOpen) return undefined;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        finishIntro();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, finishIntro]);

  const copy =
    lang === 'en'
      ? {
          studioTag: 'TAI PHOTOGRAPHY • GAURAV PAWAR',
          welcome: 'ताई फोटोग्राफीमध्ये आपले मनःपूर्वक स्वागत आहे!',
          englishWelcome: 'Warm Welcome to TAI PHOTOGRAPHY!',
          tagline: 'प्रत्येक क्षण सुंदर... प्रत्येक आठवण खास!',
          englishTagline: 'Every Moment Beautiful... Every Memory Special!',
          skip: 'Skip Intro',
          enter: 'वेबसाइट पहा',
        }
      : {
          studioTag: 'ताई फोटोग्राफी • गौरव पवार',
          welcome: 'ताई फोटोग्राफीमध्ये आपले मनःपूर्वक स्वागत आहे!',
          englishWelcome: '',
          tagline: 'प्रत्येक क्षण सुंदर... प्रत्येक आठवण खास!',
          englishTagline: '',
          skip: 'पुढे जा',
          enter: 'वेबसाइट पहा',
        };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key={`studio-intro-${runId}`}
          className="tp-intro"
          role="dialog"
          aria-modal="true"
          aria-label={copy.welcome}
          initial={{ opacity: 1, scale: 1 }}
          exit={{
            opacity: 0,
            scale: isCompactViewport ? 1.03 : 1.08,
            transition: { duration: 0.65, ease: LUXURY_EASE },
          }}
        >
          {/* Ambient Golden Studio Backdrop, Streaks & Bokeh Particles */}
          <div className="tp-intro__glow" aria-hidden="true" />
          <div className="tp-intro__streaks" aria-hidden="true">
            <span className="tp-intro__streak tp-intro__streak--1" />
            <span className="tp-intro__streak tp-intro__streak--2" />
          </div>
          <GoldenParticles density={30} className="tp-intro__particles" />

          {/* Expanding Gold Camera-Lens Aperture Ring on Studio Entry */}
          <motion.div
            className="tp-intro__lens-iris"
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.45, rotate: 0 }}
            exit={{
              opacity: [0, 0.9, 0],
              scale: isCompactViewport ? 2.4 : 3.4,
              rotate: 52,
              transition: { duration: 0.65, ease: LUXURY_EASE },
            }}
          >
            <svg viewBox="0 0 200 200" className="tp-intro__iris-svg">
              <circle cx="100" cy="100" r="90" fill="none" stroke="rgba(212,175,55,0.65)" strokeWidth="1.6" />
              <circle cx="100" cy="100" r="68" fill="none" stroke="rgba(232,213,163,0.45)" strokeWidth="1" strokeDasharray="8 6" />
              <circle cx="100" cy="100" r="46" fill="none" stroke="rgba(212,175,55,0.75)" strokeWidth="1.2" />
              <line x1="100" y1="10" x2="132" y2="62" stroke="rgba(212,175,55,0.5)" strokeWidth="1" />
              <line x1="190" y1="100" x2="138" y2="132" stroke="rgba(212,175,55,0.5)" strokeWidth="1" />
              <line x1="100" y1="190" x2="68" y2="138" stroke="rgba(212,175,55,0.5)" strokeWidth="1" />
              <line x1="100" y1="100" x2="62" y2="68" stroke="rgba(212,175,55,0.5)" strokeWidth="1" />
            </svg>
          </motion.div>

          {/* Soft Studio Camera Flash Aura */}
          <motion.div
            className="tp-intro__flash"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.28, 0] }}
            transition={{ duration: 0.9, delay: 0.3, ease: 'easeOut' }}
          />

          {/* Camera Viewfinder Frame Corners */}
          <div className="tp-intro__viewfinder" aria-hidden="true">
            <span className="tp-intro__vf-corner tp-intro__vf-corner--tl" />
            <span className="tp-intro__vf-corner tp-intro__vf-corner--tr" />
            <span className="tp-intro__vf-corner tp-intro__vf-corner--bl" />
            <span className="tp-intro__vf-corner tp-intro__vf-corner--br" />
          </div>

          {/* Top Bar: Studio Brand & Skip Intro */}
          <div className="tp-intro__topbar">
            <div className="tp-intro__brand-chip">
              <Camera size={14} aria-hidden="true" />
              <span>{copy.studioTag}</span>
            </div>

            <div className="tp-intro__actions">
              <button
                type="button"
                className="tp-intro__skip-btn"
                onClick={finishIntro}
              >
                <span>{copy.skip}</span>
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Centered 3D Logo Reveal & Welcome Typography */}
          <div className="tp-intro__center">
            <div className="tp-intro__logo-stage">
              <div className="tp-intro__logo-halo" aria-hidden="true" />
              <motion.div
                className="tp-intro__logo-3d"
                initial={{
                  opacity: 0,
                  scale: 0.84,
                  rotateX: isCompactViewport ? 0 : 28,
                  rotateY: isCompactViewport ? 0 : -16,
                  y: 18,
                }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  rotateX: 0,
                  rotateY: 0,
                  y: 0,
                }}
                transition={{ duration: 0.82, ease: LUXURY_EASE }}
              >
                <BrandLogo variant="mark" size="lg" className="tp-intro__logo" />
              </motion.div>
            </div>

            <motion.div
              className="tp-intro__divider"
              aria-hidden="true"
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.62, delay: 0.3, ease: LUXURY_EASE }}
            />

            <motion.h1
              className="tp-intro__welcome"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.68, delay: 0.42, ease: LUXURY_EASE }}
            >
              {copy.welcome}
            </motion.h1>

            {copy.englishWelcome && (
              <motion.p
                className="tp-intro__welcome-en"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.52, ease: LUXURY_EASE }}
              >
                {copy.englishWelcome}
              </motion.p>
            )}

            <motion.p
              className="tp-intro__tagline"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.68, delay: 0.62, ease: LUXURY_EASE }}
            >
              {copy.tagline}
            </motion.p>

            {copy.englishTagline && (
              <motion.p
                className="tp-intro__tagline-en"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.55, delay: 0.72 }}
              >
                {copy.englishTagline}
              </motion.p>
            )}

            <motion.div
              className="tp-intro__enter-wrap"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.58, delay: 0.8, ease: LUXURY_EASE }}
            >
              <button
                type="button"
                className="tp-intro__enter-btn"
                onClick={finishIntro}
              >
                <span className="tp-intro__enter-shine" aria-hidden="true" />
                <span>{copy.enter}</span>
                <ArrowRight size={17} aria-hidden="true" className="tp-intro__enter-arrow" />
              </button>
            </motion.div>
          </div>

          {/* Bottom Sleek Progress Line */}
          <div className="tp-intro__bottom">
            <div className="tp-intro__track" aria-hidden="true">
              <motion.div
                key={`progress-${runId}`}
                className="tp-intro__fill"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: INTRO_DURATION_MS / 1000, ease: 'linear' }}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
