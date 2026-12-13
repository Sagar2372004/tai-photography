import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import SectionHeading from '../../components/SectionHeading/SectionHeading';
import { useLanguage } from '../../context/useLanguage';
import { SERVICES } from '../../data/services';
import { TRANSLATIONS } from '../../data/translations';
import { buildServiceEnquiryMessage, buildWhatsAppUrl } from '../../utils/whatsapp';
import './Services.css';

const TOTAL_CARDS = SERVICES.length;
const STEP_DEG = 360 / TOTAL_CARDS;

function getRingRadius(viewportWidth) {
  if (viewportWidth < 520) return 315;
  if (viewportWidth < 1080) return 375;
  return 455;
}

export default function Services({ onSelectCategory }) {
  const { lang } = useLanguage();
  const t = TRANSLATIONS[lang].services;

  const stageRef = useRef(null);
  const cardRefs = useRef([]);
  const currentAngleRef = useRef(0);
  const targetAngleRef = useRef(0);
  const isHoveredRef = useRef(false);
  const touchStartXRef = useRef(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isAutoRotating, setIsAutoRotating] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const isAutoRef = useRef(isAutoRotating);

  useEffect(() => {
    isAutoRef.current = isAutoRotating;
  }, [isAutoRotating]);

  const handleExplorePortfolio = (categoryFilter) => {
    onSelectCategory?.(categoryFilter || 'All');
    const portfolioEl = document.getElementById('portfolio');
    portfolioEl?.scrollIntoView({ behavior: 'smooth' });
  };

  const rotateBySteps = useCallback((steps) => {
    // Snap target cleanly to the nearest 45-degree step + delta
    const snapped = Math.round(targetAngleRef.current / STEP_DEG) * STEP_DEG;
    targetAngleRef.current = snapped + steps * STEP_DEG;
  }, []);

  const jumpToCard = useCallback((index) => {
    const desiredMod = -index * STEP_DEG;
    const current = targetAngleRef.current;
    // Pick shortest angular path
    const diff = ((((desiredMod - current) % 360) + 540) % 360) - 180;
    targetAngleRef.current = current + diff;
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let radius = getRingRadius(window.innerWidth);
    let lastTime = performance.now();
    let frameId = null;
    let isInView = true;
    let lastReportedIndex = 0;

    const handleResize = () => {
      radius = getRingRadius(window.innerWidth);
    };

    const startLoop = () => {
      if (frameId !== null) return;
      lastTime = performance.now();
      frameId = window.requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
        frameId = null;
      }
    };

    const observer =
      typeof IntersectionObserver !== 'undefined' && stageRef.current
        ? new IntersectionObserver(
            (entries) => {
              isInView = entries[0]?.isIntersecting ?? true;
              if (isInView && !document.hidden) {
                startLoop();
              } else {
                stopLoop();
              }
            },
            { threshold: 0.05 }
          )
        : null;

    if (stageRef.current) observer?.observe(stageRef.current);
    window.addEventListener('resize', handleResize, { passive: true });

    const applyTransforms = (ringAngle) => {
      const isNarrow = window.innerWidth < 520;
      for (let i = 0; i < TOTAL_CARDS; i += 1) {
        const el = cardRefs.current[i];
        if (!el) continue;

        const cardAngle = i * STEP_DEG + ringAngle;
        const rad = (cardAngle * Math.PI) / 180;
        const depth = Math.cos(rad);

        const scale = isNarrow
          ? depth > 0.85
            ? 1
            : 0.72 + ((depth + 1) / 2) * 0.14
          : 0.78 + ((depth + 1) / 2) * 0.22;

        const opacity = isNarrow
          ? depth < 0.78
            ? Math.max(0.08, (depth + 0.5) * 0.28)
            : 0.4 + ((depth - 0.78) / 0.22) * 0.6
          : depth < -0.25
            ? 0.14
            : 0.35 + ((depth + 0.25) / 1.25) * 0.65;

        const zIndex = Math.round((depth + 1) * 50);

        el.style.transform = `translate3d(-50%, -50%, 0) rotateY(${cardAngle}deg) translateZ(${radius}px) scale(${scale})`;
        el.style.opacity = String(Math.max(0.08, Math.min(1, opacity)));
        el.style.zIndex = String(zIndex);
        el.style.pointerEvents = depth > (isNarrow ? 0.65 : 0.2) ? 'auto' : 'none';
        el.classList.toggle('is-front', depth > 0.88);
      }
    };

    applyTransforms(currentAngleRef.current);

    function tick(now) {
      if (!isInView || document.hidden) {
        frameId = null;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (isAutoRef.current && !isHoveredRef.current && !reducedMotion) {
        targetAngleRef.current -= dt * 11;
      }

      if (reducedMotion) {
        currentAngleRef.current = targetAngleRef.current;
      } else {
        currentAngleRef.current += (targetAngleRef.current - currentAngleRef.current) * 0.085;
      }

      const ringAngle = currentAngleRef.current;
      applyTransforms(ringAngle);

      const normalized = (((-ringAngle % 360) + 360) % 360);
      const frontIdx = Math.round(normalized / STEP_DEG) % TOTAL_CARDS;
      if (frontIdx !== lastReportedIndex) {
        lastReportedIndex = frontIdx;
        setActiveIndex(frontIdx);
      }

      frameId = window.requestAnimationFrame(tick);
    }

    const handleVisibility = () => {
      if (isInView && !document.hidden) {
        startLoop();
      } else {
        stopLoop();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    startLoop();

    return () => {
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
      observer?.disconnect();
      stopLoop();
    };
  }, []);

  const handleTouchStart = (event) => {
    touchStartXRef.current = event.touches[0]?.clientX ?? null;
    isHoveredRef.current = true;
  };

  const handleTouchEnd = (event) => {
    const startX = touchStartXRef.current;
    const endX = event.changedTouches[0]?.clientX ?? null;
    touchStartXRef.current = null;
    isHoveredRef.current = false;

    if (startX !== null && endX !== null) {
      const dx = endX - startX;
      if (Math.abs(dx) > 36) {
        rotateBySteps(dx > 0 ? 1 : -1);
      }
    }
  };

  return (
    <section id="services" className="section tp-services" aria-labelledby="services-heading">
      <div className="container">
        <SectionHeading
          id="services-heading"
          eyebrow={t.eyebrow}
          title={t.title}
          description={t.description}
        />

        {/* 3D Rotating Ring Carousel */}
        <div
          ref={stageRef}
          className="tp-ring-stage"
          onMouseEnter={() => {
            isHoveredRef.current = true;
          }}
          onMouseLeave={() => {
            isHoveredRef.current = false;
          }}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div className="tp-ring-orbit-glow" aria-hidden="true" />
          <div className="tp-ring-track" aria-hidden="true" />

          <div className="tp-ring-carousel">
            {SERVICES.map((service, index) => {
              const copy = service[lang];
              const whatsappHref = buildWhatsAppUrl(
                buildServiceEnquiryMessage(copy.title, lang)
              );

              return (
                <article
                  key={service.id}
                  ref={(node) => {
                    cardRefs.current[index] = node;
                  }}
                  className="tp-service-card tp-ring-card"
                  onClick={() => {
                    if (index !== activeIndex) {
                      jumpToCard(index);
                    }
                  }}
                >
                  <div className="tp-service-card__media">
                    <img
                      src={service.image}
                      alt={copy.alt}
                      className="tp-service-card__img"
                      width={service.width}
                      height={service.height}
                      loading="lazy"
                      decoding="async"
                    />
                    <div className="tp-service-card__overlay" />
                    <div className="tp-service-card__inset-frame" aria-hidden="true" />
                    <span className="tp-service-card__index" aria-hidden="true">
                      0{index + 1}
                    </span>
                  </div>

                  <div className="tp-service-card__body">
                    <p className="tp-service-card__subtitle">{copy.subtitle}</p>
                    <h3 className="tp-service-card__title">{copy.title}</h3>
                    <p className="tp-service-card__desc">{copy.description}</p>

                    <div className="tp-service-card__footer">
                      <a
                        href="#portfolio"
                        className="tp-service-card__explore"
                        onClick={(event) => {
                          event.preventDefault();
                          event.stopPropagation();
                          handleExplorePortfolio(service.categoryFilter);
                        }}
                      >
                        <span>{t.exploreBtn}</span>
                        <ArrowUpRight size={15} aria-hidden="true" />
                      </a>

                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="tp-service-card__enquire"
                        aria-label={`${copy.title} — ${t.enquireBtn}`}
                        onClick={(event) => event.stopPropagation()}
                      >
                        {t.enquireBtn}
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Ring Controls & Quick Service Selector */}
        <div className="tp-ring-controls">
          <div className="tp-ring-controls__buttons">
            <button
              type="button"
              className="tp-ring-btn"
              onClick={() => rotateBySteps(1)}
              aria-label={lang === 'mr' ? 'मागील सेवा' : 'Previous service'}
            >
              <ChevronLeft size={20} aria-hidden="true" />
            </button>

            <button
              type="button"
              className="tp-ring-btn"
              onClick={() => setIsAutoRotating((prev) => !prev)}
              aria-label={
                isAutoRotating
                  ? lang === 'mr'
                    ? 'रिंग फिरणे थांबवा'
                    : 'Pause ring rotation'
                  : lang === 'mr'
                    ? 'रिंग फिरवणे सुरू करा'
                    : 'Play ring rotation'
              }
            >
              {isAutoRotating ? (
                <Pause size={17} aria-hidden="true" />
              ) : (
                <Play size={17} aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              className="tp-ring-btn"
              onClick={() => rotateBySteps(-1)}
              aria-label={lang === 'mr' ? 'पुढील सेवा' : 'Next service'}
            >
              <ChevronRight size={20} aria-hidden="true" />
            </button>
          </div>

          <div
            className="tp-ring-pills"
            role="tablist"
            aria-label={lang === 'mr' ? 'सेवा निवडा' : 'Select service'}
          >
            {SERVICES.map((service, idx) => {
              const isSelected = activeIndex === idx;
              return (
                <button
                  key={service.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`tp-ring-pill ${isSelected ? 'is-active' : ''}`}
                  onClick={() => jumpToCard(idx)}
                >
                  <span className="tp-ring-pill__num">0{idx + 1}</span>
                  <span className="tp-ring-pill__label">{service[lang].title}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
