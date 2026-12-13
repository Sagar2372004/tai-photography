import { useRef } from 'react';
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion';
import { ChevronDown, MessageCircle, Phone } from 'lucide-react';
import Button from '../../components/Buttons/Button';
import CameraLens3D from '../../components/CameraLens3D/CameraLens3D';
import GoldenParticles from '../../components/GoldenParticles/GoldenParticles';
import { useLanguage } from '../../context/useLanguage';
import { TRANSLATIONS } from '../../data/translations';
import { STUDIO_INFO } from '../../data/studio';
import { buildWhatsAppUrl, WHATSAPP_DEFAULT_MESSAGES } from '../../utils/whatsapp';
import { LUXURY_EASE } from '../../utils/animations';
import './Hero.css';

export default function Hero() {
  const { lang } = useLanguage();
  const t = TRANSLATIONS[lang].hero;

  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const scrollMediaY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0.15]);

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 75, damping: 20, mass: 0.8 });
  const smoothY = useSpring(pointerY, { stiffness: 75, damping: 20, mass: 0.8 });

  const mediaShiftX = useTransform(smoothX, [-1, 1], ['10px', '-10px']);
  const mediaShiftY = useTransform(smoothY, [-1, 1], ['6px', '-6px']);
  const cameraRotateY = useTransform(smoothX, [-1, 1], [-1.5, 1.5]);
  const cameraRotateX = useTransform(smoothY, [-1, 1], [1.2, -1.2]);

  const handleMouseMove = (event) => {
    if (
      typeof window === 'undefined' ||
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const rect = heroRef.current?.getBoundingClientRect();
    if (!rect || !rect.width || !rect.height) return;

    const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    pointerX.set(nx);
    pointerY.set(ny);
  };

  const handleMouseLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  const whatsappUrl = buildWhatsAppUrl(WHATSAPP_DEFAULT_MESSAGES[lang]);

  return (
    <section
      id="home"
      ref={heroRef}
      className="tp-hero"
      aria-label={t.eyebrow}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Layer 1: 3D Depth Photography Backdrop */}
      <motion.div
        className="tp-hero__media"
        style={{
          y: scrollMediaY,
          x: mediaShiftX,
          translateY: mediaShiftY,
          rotateX: cameraRotateX,
          rotateY: cameraRotateY,
        }}
        aria-hidden="true"
      >
        <motion.img
          src="/images/mr-haldi.webp"
          alt="ताई फोटोग्राफी — पारंपरिक मराठी हळद व लग्न छायाचित्र"
          className="tp-hero__image"
          width={1200}
          height={798}
          fetchPriority="high"
          initial={{ scale: 1.12, opacity: 0.35 }}
          animate={{ scale: 1.03, opacity: 1 }}
          transition={{ duration: 1.65, ease: LUXURY_EASE }}
        />
        <div className="tp-hero__overlay" />
        <div className="tp-hero__vignette" />
        <div className="tp-hero__light-beam" />
      </motion.div>

      {/* Layer 2: Floating Golden Dust Particles */}
      <GoldenParticles density={38} trackPointer className="tp-hero__particles" />

      {/* Layer 3: Architectural Gold Frame */}
      <div className="tp-hero__frame" aria-hidden="true">
        <span className="tp-hero__corner tp-hero__corner--tl" />
        <span className="tp-hero__corner tp-hero__corner--tr" />
        <span className="tp-hero__corner tp-hero__corner--bl" />
        <span className="tp-hero__corner tp-hero__corner--br" />
      </div>

      {/* Layer 4: Foreground Two-Column Editorial Copy + 3D Camera Lens & Real Frames */}
      <motion.div className="container tp-hero__layout" style={{ opacity: contentOpacity }}>
        <div className="tp-hero__copy">
          <motion.div
            className="tp-hero__eyebrow-wrap"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.16, ease: LUXURY_EASE }}
          >
            <span className="tp-hero__gold-line" aria-hidden="true" />
            <span className="tp-hero__brand">{t.eyebrow}</span>
          </motion.div>

          <motion.p
            className="tp-hero__quote"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.28, ease: LUXURY_EASE }}
          >
            {t.quote}
          </motion.p>

          <h1 className="tp-hero__title">
            <span className="tp-hero__title-mask">
              <motion.span
                className="tp-hero__title-line"
                initial={{ y: '108%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{ duration: 0.88, delay: 0.38, ease: LUXURY_EASE }}
              >
                {t.titleLine1}
              </motion.span>
            </span>
            <span className="tp-hero__title-mask">
              <motion.span
                className="tp-hero__title-accent"
                initial={{ y: '108%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{ duration: 0.92, delay: 0.5, ease: LUXURY_EASE }}
              >
                {t.titleLine2}
              </motion.span>
            </span>
          </h1>

          <motion.p
            className="tp-hero__desc"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.62, ease: LUXURY_EASE }}
          >
            {t.description}
          </motion.p>

          <motion.div
            className="tp-hero__actions"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.72, ease: LUXURY_EASE }}
          >
            <Button
              href={whatsappUrl}
              target="_blank"
              variant="primary"
              size="lg"
              icon={MessageCircle}
            >
              {t.whatsappBtn}
            </Button>

            <Button
              href={STUDIO_INFO.phonePrimaryHref}
              variant="outline"
              size="lg"
              icon={Phone}
              showArrow={false}
            >
              {t.callBtn}
            </Button>

            <Button href="#portfolio" variant="ghost" size="md">
              {t.exploreBtn}
            </Button>
          </motion.div>
        </div>

        <div className="tp-hero__visual">
          <CameraLens3D lang={lang} />
        </div>
      </motion.div>

      <div className="container tp-hero__bottom-bar">
        <span className="tp-hero__discipline">{t.discipline1}</span>

        <motion.a
          href="#about"
          className="tp-hero__scroll"
          aria-label={t.scroll}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.0, duration: 0.8 }}
        >
          <span className="tp-hero__scroll-text">{t.scroll}</span>
          <span className="tp-hero__scroll-line" aria-hidden="true" />
          <ChevronDown size={15} className="tp-hero__scroll-icon" aria-hidden="true" />
        </motion.a>

        <span className="tp-hero__discipline">{t.discipline2}</span>
      </div>
    </section>
  );
}
