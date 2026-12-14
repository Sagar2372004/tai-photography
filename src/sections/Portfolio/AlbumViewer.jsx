import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Expand,
  ImageOff,
  MessageCircle,
} from 'lucide-react';
import BrandLogo from '../../components/BrandLogo/BrandLogo';
import GoldenParticles from '../../components/GoldenParticles/GoldenParticles';
import { buildServiceEnquiryMessage, buildWhatsAppUrl } from '../../utils/whatsapp';
import { LUXURY_EASE } from '../../utils/animations';
import './AlbumViewer.css';

function useIsMobileAlbum() {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return isMobile;
}

/**
 * Renders one printed sheet inside the open 3D wedding photobook.
 */
function AlbumPageContent({
  item,
  itemIndex,
  side,
  lang,
  labels,
  categoryLabel,
  bookSimilarLabel,
  onOpenLightbox,
  interactive = true,
}) {
  if (!item) {
    return (
      <div className={`tp-book-page tp-book-page--${side} tp-book-page--dedication`}>
        <div className="tp-book-paper-border" aria-hidden="true" />
        <div className="tp-book-gutter" aria-hidden="true" />

        <div className="tp-book-dedication-inner">
          <BrandLogo variant="mark" size="md" />
          <h4>{labels.endCardTitle}</h4>
          <p>{labels.endCardDesc}</p>
          {interactive && (
            <a
              href={buildWhatsAppUrl(buildServiceEnquiryMessage(categoryLabel, lang))}
              target="_blank"
              rel="noopener noreferrer"
              className="tp-album-book-btn"
            >
              <MessageCircle size={16} aria-hidden="true" />
              <span>{bookSimilarLabel}</span>
            </a>
          )}
        </div>
      </div>
    );
  }

  const copy = item[lang];

  return (
    <div className={`tp-book-page tp-book-page--${side}`}>
      <div className="tp-book-paper-border" aria-hidden="true" />
      <div className="tp-book-sheen" aria-hidden="true" />
      <div className="tp-book-gutter" aria-hidden="true" />

      <div className="tp-book-photo-stage">
        <div className="tp-book-photo-mount">
          <img
            src={item.image}
            alt={copy.alt}
            className="tp-book-photo"
            width={item.width}
            height={item.height}
            draggable={false}
          />
        </div>

        {interactive && (
          <button
            type="button"
            className="tp-book-zoom-btn"
            onClick={(e) => {
              e.stopPropagation();
              onOpenLightbox(itemIndex, e.currentTarget);
            }}
            aria-label={`${copy.title} — ${labels.tapZoom}`}
          >
            <Expand size={14} aria-hidden="true" />
            <span>{labels.tapZoom}</span>
          </button>
        )}
      </div>

      <div className="tp-book-caption">
        <span className="tp-book-page-num">
          {String(itemIndex + 1).padStart(2, '0')}
        </span>
        <div className="tp-book-caption-copy">
          <h4>{copy.title}</h4>
          <p>{copy.caption}</p>
        </div>
      </div>
    </div>
  );
}

export default function AlbumViewer({
  activeCategory,
  items,
  lang,
  categoryLabel,
  hasOpenedOnce,
  onFirstAutoOpen,
  resetNonce,
  isLightboxOpen,
  onOpenLightbox,
  topSlot,
}) {
  const isMobile = useIsMobileAlbum();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const runwayRef = useRef(null);
  const stickyStageRef = useRef(null);
  const stageFocusRef = useRef(null);
  const flipSeqRef = useRef(0);
  const dragStartXRef = useRef(null);
  const startedOpeningRef = useRef(false);

  // Opening choreography: 'closed' -> 'lifting' (280ms) -> 'open' (~920ms 3D flap = ~1.2s total)
  const [openPhase, setOpenPhase] = useState('closed');
  const [showOpeningFlap, setShowOpeningFlap] = useState(false);

  const effectiveOpenPhase =
    prefersReducedMotion || (hasOpenedOnce && openPhase === 'closed') ? 'open' : openPhase;
  const effectiveShowFlap = !prefersReducedMotion && showOpeningFlap;

  // Bind spread state to activeCategory/resetNonce so switching categories resets cleanly to page 01
  const resetKey = `${activeCategory}-${resetNonce}`;
  const [pageState, setPageState] = useState({ resetKey, index: 0, flipJob: null });
  const spreadIndex = pageState.resetKey === resetKey ? pageState.index : 0;
  const flipJob = pageState.resetKey === resetKey ? pageState.flipJob : null;

  // Build spreads: 1 photo per page on mobile, 2 photos side-by-side on tablet/desktop
  const spreads = useMemo(() => {
    if (!items.length) return [];

    if (isMobile) {
      return items.map((item, idx) => ({
        id: `m-${item.id}`,
        left: null,
        right: item,
        leftIndex: null,
        rightIndex: idx,
      }));
    }

    const pairs = [];
    for (let i = 0; i < items.length; i += 2) {
      pairs.push({
        id: `s-${items[i].id}-${items[i + 1]?.id || 'end'}`,
        left: items[i],
        right: items[i + 1] || null,
        leftIndex: i,
        rightIndex: items[i + 1] ? i + 1 : null,
      });
    }
    return pairs;
  }, [items, isMobile]);

  const totalSpreads = spreads.length;
  const maxIndex = Math.max(0, totalSpreads - 1);
  const safeSpreadIndex = Math.min(spreadIndex, maxIndex);
  const displayTargetIndex = flipJob ? Math.min(flipJob.toIndex, maxIndex) : safeSpreadIndex;

  // Scroll-linked album driver (disabled under prefers-reduced-motion or <= 1 spread)
  const isScrollDriven = !prefersReducedMotion && totalSpreads > 1;
  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ['start start', 'end end'],
  });

  const progressScaleX = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const bookScrollY = useTransform(scrollYProgress, [0, 1], [6, -6]);
  const bookScrollRotateX = useTransform(scrollYProgress, [0, 0.5, 1], [1.2, 0, -1.2]);

  // Trigger auto-open once per visit when the gallery enters >= 48% viewport
  useEffect(() => {
    if (prefersReducedMotion || hasOpenedOnce || startedOpeningRef.current) {
      return undefined;
    }

    const target = stickyStageRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }

    let liftTimer = null;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry || entry.intersectionRatio < 0.48 || startedOpeningRef.current) return;

        startedOpeningRef.current = true;
        observer.disconnect();
        setOpenPhase('lifting');

        liftTimer = window.setTimeout(() => {
          setOpenPhase('open');
          setShowOpeningFlap(true);
          onFirstAutoOpen?.();
        }, 280);
      },
      { threshold: [0, 0.48, 0.65] }
    );

    observer.observe(target);
    return () => {
      observer.disconnect();
      if (liftTimer) window.clearTimeout(liftTimer);
    };
  }, [hasOpenedOnce, onFirstAutoOpen, prefersReducedMotion]);

  const triggerFlip = useCallback(
    (rawTarget) => {
      const target = Math.max(0, Math.min(maxIndex, rawTarget));
      const currentAnchor = flipJob ? Math.min(flipJob.toIndex, maxIndex) : safeSpreadIndex;
      if (target === currentAnchor) return;

      if (prefersReducedMotion) {
        setPageState({ resetKey, index: target, flipJob: null });
        return;
      }

      flipSeqRef.current += 1;
      setPageState({
        resetKey,
        index: currentAnchor,
        flipJob: {
          key: flipSeqRef.current,
          fromIndex: currentAnchor,
          toIndex: target,
          direction: target > currentAnchor ? 'next' : 'prev',
        },
      });
    },
    [flipJob, maxIndex, prefersReducedMotion, resetKey, safeSpreadIndex]
  );

  // Sync scroll position to album spreads with zero per-pixel React re-renders
  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (!isScrollDriven || effectiveOpenPhase !== 'open' || isLightboxOpen) return;
    const clamped = Math.max(0, Math.min(0.9999, latest));
    const nextSpread = Math.min(maxIndex, Math.floor(clamped * totalSpreads));
    if (nextSpread !== displayTargetIndex) {
      triggerFlip(nextSpread);
    }
  });

  const handleFlipComplete = useCallback(
    (completedKey, targetIdx) => {
      setPageState((prev) => {
        if (prev.resetKey !== resetKey || !prev.flipJob || prev.flipJob.key !== completedKey) {
          return prev;
        }
        return { resetKey, index: Math.min(targetIdx, maxIndex), flipJob: null };
      });
    },
    [maxIndex, resetKey]
  );

  // Navigate to a specific spread via controls (syncs scroll position in scroll-driven mode)
  const navigateToSpread = useCallback(
    (rawTarget) => {
      const target = Math.max(0, Math.min(maxIndex, rawTarget));
      if (effectiveOpenPhase !== 'open') return;

      if (isScrollDriven && runwayRef.current && stickyStageRef.current) {
        const runwayRect = runwayRef.current.getBoundingClientRect();
        const stickyHeight = stickyStageRef.current.offsetHeight || window.innerHeight;
        const runwayTop = runwayRect.top + window.scrollY;
        const scrollableRange = Math.max(1, runwayRect.height - stickyHeight);
        const targetProgress = target === 0 ? 0 : (target + 0.35) / totalSpreads;
        const targetY = runwayTop + targetProgress * scrollableRange;
        window.scrollTo({ top: targetY, behavior: 'smooth' });
        return;
      }

      triggerFlip(target);
    },
    [effectiveOpenPhase, isScrollDriven, maxIndex, totalSpreads, triggerFlip]
  );

  // Keyboard navigation when focused inside the album stage
  const handleStageKeyDown = (event) => {
    if (isLightboxOpen || effectiveOpenPhase !== 'open') return;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      navigateToSpread(displayTargetIndex - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      navigateToSpread(displayTargetIndex + 1);
    }
  };

  // Drag & touch swipe gestures across pages
  const handleTouchStart = (e) => {
    dragStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    if (dragStartXRef.current === null || effectiveOpenPhase !== 'open') return;
    const endX = e.changedTouches[0]?.clientX ?? null;
    const startX = dragStartXRef.current;
    dragStartXRef.current = null;
    if (endX === null) return;
    const dx = endX - startX;
    if (dx < -40) navigateToSpread(displayTargetIndex + 1);
    if (dx > 40) navigateToSpread(displayTargetIndex - 1);
  };

  const handlePointerDown = (e) => {
    if (e.pointerType === 'touch' || effectiveOpenPhase !== 'open') return;
    if (e.target.closest('button, a')) return;
    dragStartXRef.current = e.clientX;
  };

  const handlePointerUp = (e) => {
    if (e.pointerType === 'touch' || effectiveOpenPhase !== 'open') return;
    if (dragStartXRef.current === null) return;
    const dx = e.clientX - dragStartXRef.current;
    dragStartXRef.current = null;
    if (dx < -48) navigateToSpread(displayTargetIndex + 1);
    if (dx > 48) navigateToSpread(displayTargetIndex - 1);
  };

  const leadPhoto = items.find((it) => it.aspect === 'landscape') || items[0] || null;
  const underPhoto =
    (leadPhoto && items.find((it) => it.id !== leadPhoto.id)) || leadPhoto;

  const labels =
    lang === 'mr'
      ? {
          photosWord: 'फोटो',
          coverTitle: 'ताई फोटोग्राफी फोटो अल्बम',
          coverSub:
            'लग्न व सोहळ्यांचा खराखुरा फोटो अल्बम पाने पलटून पहा.',
          prevPage: 'मागील पान',
          nextPage: 'पुढील पान',
          pageOf: 'पान',
          endCardTitle: 'ताई फोटोग्राफी • गौरव पवार',
          endCardDesc:
            'तुमच्याही खास सोहळ्याचा असाच सुंदर फोटो अल्बम बनवण्यासाठी आजच संपर्क करा.',
          tapZoom: 'फोटो मोठा पहा',
          whatsappBook: 'WhatsApp वर बुकिंग करा',
          emptyCategory: 'या प्रकारात अजून फोटो नाहीत',
          scrollHint: 'पाने पलटण्यासाठी खाली स्क्रोल करा',
        }
      : {
          photosWord: 'Photos',
          coverTitle: 'TAI Photography Wedding Album',
          coverSub:
            'Turn through full-resolution pages of the 3D hardcover photography album.',
          prevPage: 'Previous Page',
          nextPage: 'Next Page',
          pageOf: 'Page',
          endCardTitle: 'TAI Photography • Gaurav Pawar',
          endCardDesc:
            'Book your wedding, pre-wedding, or family celebration to craft a timeless album like this.',
          tapZoom: 'View Full Photo',
          whatsappBook: 'Book on WhatsApp',
          emptyCategory: 'No photos in this category yet.',
          scrollHint: 'Scroll down to turn pages',
        };

  const whatsappUrl = buildWhatsAppUrl(buildServiceEnquiryMessage(categoryLabel, lang));

  const isFlipping = Boolean(flipJob);
  const fromSpread = flipJob ? spreads[Math.min(flipJob.fromIndex, maxIndex)] : null;
  const toSpread = flipJob ? spreads[Math.min(flipJob.toIndex, maxIndex)] : null;
  const restingSpread = spreads[safeSpreadIndex] || null;

  const baseLeftSpread = !isFlipping
    ? restingSpread
    : flipJob.direction === 'next'
      ? fromSpread
      : toSpread;

  const baseRightSpread = !isFlipping
    ? restingSpread
    : flipJob.direction === 'next'
      ? toSpread
      : fromSpread;

  const mobileBaseSpread = !isFlipping
    ? restingSpread
    : flipJob.direction === 'next'
      ? toSpread
      : fromSpread;

  // Displayed photo number tracks lead photo of active spread (e.g., "पान 01 / 14")
  const activeSpread = spreads[displayTargetIndex] || restingSpread;
  const activeLeadIdx =
    activeSpread && activeSpread.leftIndex !== null
      ? activeSpread.leftIndex
      : activeSpread?.rightIndex ?? 0;
  const currentPhotoNum = items.length ? activeLeadIdx + 1 : 0;

  const runwayStyle = isScrollDriven
    ? { '--album-spreads': totalSpreads }
    : undefined;

  return (
    <div
      ref={runwayRef}
      className={`tp-album-runway ${isScrollDriven ? 'is-scroll-driven' : 'is-static'}`}
      style={runwayStyle}
    >
      <div ref={stickyStageRef} className="tp-album-sticky-stage">
        {!prefersReducedMotion && !isMobile && (
          <GoldenParticles density={14} className="tp-album-stage__particles" />
        )}

        <div className="container tp-album-sticky-inner">
          {topSlot}

          <div
            ref={stageFocusRef}
            className="tp-album-canvas"
            tabIndex={0}
            onKeyDown={handleStageKeyDown}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            aria-label={`${categoryLabel} — ${labels.coverTitle}`}
          >
            {items.length === 0 ? (
              /* Empty Category State inside Album Frame */
              <div className="tp-album-empty-state">
                <div className="tp-album-empty-state__inner">
                  <span className="tp-album-badge">
                    <BookOpen size={15} aria-hidden="true" />
                    <span>
                      {categoryLabel} • 0 {labels.photosWord}
                    </span>
                  </span>
                  <ImageOff size={32} className="gold-text" aria-hidden="true" />
                  <p>{labels.emptyCategory}</p>
                </div>
              </div>
            ) : effectiveOpenPhase !== 'open' && leadPhoto ? (
              /* Phase 1: Centered Large Closed 3D Cover (No Open Button, Auto-Opens at >= 50% in View) */
              <div className="tp-album-cover-stage">
                <div className="tp-album-cover-glow" aria-hidden="true" />

                {underPhoto && (
                  <div className="tp-album-underbook" aria-hidden="true">
                    <div className="tp-album-underbook__face">
                      <img
                        src={underPhoto.image}
                        alt=""
                        width={underPhoto.width}
                        height={underPhoto.height}
                        loading="lazy"
                      />
                      <span className="tp-album-physical-hinge" />
                    </div>
                    <div className="tp-album-physical-foreedge" />
                  </div>
                )}

                <motion.div
                  className={`tp-album-cover-card ${effectiveOpenPhase === 'lifting' ? 'is-lifting' : ''}`}
                  animate={
                    effectiveOpenPhase === 'lifting'
                      ? { y: -12, scale: 1.022 }
                      : { y: 0, scale: 1 }
                  }
                  transition={{ duration: 0.28, ease: LUXURY_EASE }}
                >
                  <div className="tp-album-physical-face">
                    <img
                      src={leadPhoto.image}
                      alt={leadPhoto[lang].alt}
                      className="tp-album-physical-img"
                      width={leadPhoto.width}
                      height={leadPhoto.height}
                    />
                    <span className="tp-album-physical-hinge" aria-hidden="true" />
                    <div className="tp-album-physical-vignette" aria-hidden="true" />
                    <div className="tp-album-gold-trim" aria-hidden="true" />

                    <div className="tp-album-cover-card__top">
                      <BrandLogo variant="mark" size="sm" />
                      <span className="tp-album-cover-card__badge">
                        {categoryLabel} • {items.length} {labels.photosWord}
                      </span>
                    </div>

                    <div className="tp-album-cover-card__footer">
                      <div className="tp-album-cover-card__text">
                        <h3>{labels.coverTitle}</h3>
                        <p>{labels.coverSub}</p>
                      </div>
                    </div>
                  </div>

                  <div className="tp-album-physical-foreedge" aria-hidden="true" />
                </motion.div>
              </div>
            ) : (
              /* Phase 2: Full-Screen Open 3D Photobook Spreads Driven by Scroll & Category */
              <div className="tp-album-open-shell">
                <header className="tp-album-modal__header">
                  <div className="tp-album-modal__title-group">
                    <span className="tp-album-badge">
                      <BookOpen size={15} aria-hidden="true" />
                      <span>
                        {categoryLabel} • {items.length} {labels.photosWord}
                      </span>
                    </span>
                    <span className="tp-album-page-counter" aria-live="polite">
                      {labels.pageOf} {String(currentPhotoNum).padStart(2, '0')} /{' '}
                      {String(items.length).padStart(2, '0')}
                    </span>
                  </div>

                  <div className="tp-album-modal__header-actions">
                    {isScrollDriven && !isMobile && (
                      <span className="tp-album-scroll-hint">{labels.scrollHint}</span>
                    )}
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="tp-album-wa-btn"
                      aria-label={labels.whatsappBook}
                    >
                      <MessageCircle size={15} aria-hidden="true" />
                      <span>{labels.whatsappBook}</span>
                    </a>
                  </div>
                </header>

                {isScrollDriven && (
                  <div className="tp-album-scroll-track" aria-hidden="true">
                    <motion.div
                      className="tp-album-scroll-fill"
                      style={{ scaleX: progressScaleX }}
                    />
                  </div>
                )}

                <motion.div
                  className={`tp-photobook-table ${isMobile ? 'is-mobile' : ''}`}
                  style={
                    isScrollDriven && !isMobile
                      ? { y: bookScrollY, rotateX: bookScrollRotateX }
                      : undefined
                  }
                >
                  <motion.div
                    className="tp-photobook-cover-frame"
                    initial={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { scale: 0.96, opacity: 0.5 }
                    }
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.72,
                      ease: LUXURY_EASE,
                    }}
                  >
                    {!isMobile && (
                      <div className="tp-photobook-stack tp-photobook-stack--left" aria-hidden="true" />
                    )}
                    <div className="tp-photobook-stack tp-photobook-stack--right" aria-hidden="true" />
                    <div className="tp-photobook-stack tp-photobook-stack--bottom" aria-hidden="true">
                      {!isMobile && <span className="tp-photobook-notch" />}
                    </div>

                    <div
                      className={`tp-photobook-stage ${isMobile ? 'is-single' : ''}`}
                      onPointerDown={handlePointerDown}
                      onPointerUp={handlePointerUp}
                    >
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={activeCategory}
                          className="tp-photobook-category-layer"
                          initial={
                            prefersReducedMotion
                              ? { opacity: 1 }
                              : { opacity: 0, scale: 0.97 }
                          }
                          animate={{ opacity: 1, scale: 1 }}
                          exit={
                            prefersReducedMotion
                              ? { opacity: 0 }
                              : { opacity: 0, scale: 0.97 }
                          }
                          transition={{
                            duration: prefersReducedMotion ? 0 : 0.34,
                            ease: LUXURY_EASE,
                          }}
                        >
                          {!isMobile && baseLeftSpread && baseRightSpread ? (
                            <>
                              <div className="tp-photobook-spread">
                                <AlbumPageContent
                                  item={baseLeftSpread.left}
                                  itemIndex={baseLeftSpread.leftIndex}
                                  side="left"
                                  lang={lang}
                                  labels={labels}
                                  categoryLabel={categoryLabel}
                                  bookSimilarLabel={labels.whatsappBook}
                                  onOpenLightbox={onOpenLightbox}
                                />

                                <AlbumPageContent
                                  item={baseRightSpread.right}
                                  itemIndex={baseRightSpread.rightIndex}
                                  side="right"
                                  lang={lang}
                                  labels={labels}
                                  categoryLabel={categoryLabel}
                                  bookSimilarLabel={labels.whatsappBook}
                                  onOpenLightbox={onOpenLightbox}
                                />
                              </div>

                              <div className="tp-photobook-center-spine" aria-hidden="true" />

                              {/* 3D Spine-Rotating Opening Front Cover Flap (Plays Once Per Visit ~0.9s + 0.28s lift) */}
                              {effectiveShowFlap && leadPhoto && (
                                <motion.div
                                  className="tp-opening-cover-flap"
                                  aria-hidden="true"
                                  initial={{ rotateY: 0, opacity: 1 }}
                                  animate={{ rotateY: -180, opacity: [1, 1, 1, 0] }}
                                  transition={{
                                    duration: 0.92,
                                    times: [0, 0.6, 0.86, 1],
                                    ease: LUXURY_EASE,
                                  }}
                                  onAnimationComplete={() => setShowOpeningFlap(false)}
                                >
                                  <div className="tp-opening-flap-front">
                                    <img src={leadPhoto.image} alt="" />
                                    <div className="tp-opening-flap-shade" />
                                    <BrandLogo variant="mark" size="sm" />
                                  </div>
                                  <div className="tp-opening-flap-lining" />
                                </motion.div>
                              )}

                              {/* Turning Page Sheet Forward */}
                              {flipJob &&
                                flipJob.direction === 'next' &&
                                fromSpread &&
                                toSpread && (
                                  <motion.div
                                    key={flipJob.key}
                                    className="tp-flip-sheet tp-flip-sheet--next"
                                    initial={{ rotateY: 0 }}
                                    animate={{ rotateY: -180 }}
                                    transition={{ duration: 0.6, ease: [0.32, 0.08, 0.24, 1] }}
                                    onAnimationComplete={() =>
                                      handleFlipComplete(flipJob.key, flipJob.toIndex)
                                    }
                                  >
                                    <div className="tp-flip-face tp-flip-face--front">
                                      <AlbumPageContent
                                        item={fromSpread.right}
                                        itemIndex={fromSpread.rightIndex}
                                        side="right"
                                        lang={lang}
                                        labels={labels}
                                        categoryLabel={categoryLabel}
                                        bookSimilarLabel={labels.whatsappBook}
                                        onOpenLightbox={onOpenLightbox}
                                        interactive={false}
                                      />
                                      <motion.div
                                        className="tp-flip-shadow"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 0.52 }}
                                        transition={{ duration: 0.3 }}
                                        aria-hidden="true"
                                      />
                                    </div>

                                    <div className="tp-flip-face tp-flip-face--back">
                                      <AlbumPageContent
                                        item={toSpread.left}
                                        itemIndex={toSpread.leftIndex}
                                        side="left"
                                        lang={lang}
                                        labels={labels}
                                        categoryLabel={categoryLabel}
                                        bookSimilarLabel={labels.whatsappBook}
                                        onOpenLightbox={onOpenLightbox}
                                        interactive={false}
                                      />
                                      <motion.div
                                        className="tp-flip-shadow"
                                        initial={{ opacity: 0.52 }}
                                        animate={{ opacity: 0 }}
                                        transition={{ duration: 0.3, delay: 0.3 }}
                                        aria-hidden="true"
                                      />
                                    </div>
                                  </motion.div>
                                )}

                              {/* Turning Page Sheet Backward */}
                              {flipJob &&
                                flipJob.direction === 'prev' &&
                                fromSpread &&
                                toSpread && (
                                  <motion.div
                                    key={flipJob.key}
                                    className="tp-flip-sheet tp-flip-sheet--prev"
                                    initial={{ rotateY: 0 }}
                                    animate={{ rotateY: 180 }}
                                    transition={{ duration: 0.6, ease: [0.32, 0.08, 0.24, 1] }}
                                    onAnimationComplete={() =>
                                      handleFlipComplete(flipJob.key, flipJob.toIndex)
                                    }
                                  >
                                    <div className="tp-flip-face tp-flip-face--front">
                                      <AlbumPageContent
                                        item={fromSpread.left}
                                        itemIndex={fromSpread.leftIndex}
                                        side="left"
                                        lang={lang}
                                        labels={labels}
                                        categoryLabel={categoryLabel}
                                        bookSimilarLabel={labels.whatsappBook}
                                        onOpenLightbox={onOpenLightbox}
                                        interactive={false}
                                      />
                                      <motion.div
                                        className="tp-flip-shadow"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 0.52 }}
                                        transition={{ duration: 0.3 }}
                                        aria-hidden="true"
                                      />
                                    </div>

                                    <div className="tp-flip-face tp-flip-face--back">
                                      <AlbumPageContent
                                        item={toSpread.right}
                                        itemIndex={toSpread.rightIndex}
                                        side="right"
                                        lang={lang}
                                        labels={labels}
                                        categoryLabel={categoryLabel}
                                        bookSimilarLabel={labels.whatsappBook}
                                        onOpenLightbox={onOpenLightbox}
                                        interactive={false}
                                      />
                                      <motion.div
                                        className="tp-flip-shadow"
                                        initial={{ opacity: 0.52 }}
                                        animate={{ opacity: 0 }}
                                        transition={{ duration: 0.3, delay: 0.3 }}
                                        aria-hidden="true"
                                      />
                                    </div>
                                  </motion.div>
                                )}
                            </>
                          ) : (
                            mobileBaseSpread && (
                              /* Mobile Single-Page 3D Photobook */
                              <div className="tp-photobook-spread tp-photobook-spread--single">
                                <AlbumPageContent
                                  item={mobileBaseSpread.right}
                                  itemIndex={mobileBaseSpread.rightIndex}
                                  side="right"
                                  lang={lang}
                                  labels={labels}
                                  categoryLabel={categoryLabel}
                                  bookSimilarLabel={labels.whatsappBook}
                                  onOpenLightbox={onOpenLightbox}
                                />

                                {effectiveShowFlap && leadPhoto && (
                                  <motion.div
                                    className="tp-opening-cover-flap tp-opening-cover-flap--mobile"
                                    aria-hidden="true"
                                    initial={{ rotateY: 0, opacity: 1 }}
                                    animate={{ rotateY: -108, opacity: [1, 1, 0] }}
                                    transition={{
                                      duration: 0.88,
                                      times: [0, 0.65, 1],
                                      ease: LUXURY_EASE,
                                    }}
                                    onAnimationComplete={() => setShowOpeningFlap(false)}
                                  >
                                    <div className="tp-opening-flap-front">
                                      <img src={leadPhoto.image} alt="" />
                                      <div className="tp-opening-flap-shade" />
                                      <BrandLogo variant="mark" size="sm" />
                                    </div>
                                  </motion.div>
                                )}

                                {flipJob && flipJob.direction === 'next' && fromSpread && (
                                  <motion.div
                                    key={flipJob.key}
                                    className="tp-flip-sheet tp-flip-sheet--mobile"
                                    initial={{ rotateY: 0, opacity: 1 }}
                                    animate={{ rotateY: -102, opacity: 0.08 }}
                                    transition={{ duration: 0.5, ease: [0.32, 0.08, 0.24, 1] }}
                                    onAnimationComplete={() =>
                                      handleFlipComplete(flipJob.key, flipJob.toIndex)
                                    }
                                  >
                                    <div className="tp-flip-face tp-flip-face--front">
                                      <AlbumPageContent
                                        item={fromSpread.right}
                                        itemIndex={fromSpread.rightIndex}
                                        side="right"
                                        lang={lang}
                                        labels={labels}
                                        categoryLabel={categoryLabel}
                                        bookSimilarLabel={labels.whatsappBook}
                                        onOpenLightbox={onOpenLightbox}
                                        interactive={false}
                                      />
                                    </div>
                                  </motion.div>
                                )}

                                {flipJob && flipJob.direction === 'prev' && toSpread && (
                                  <motion.div
                                    key={flipJob.key}
                                    className="tp-flip-sheet tp-flip-sheet--mobile"
                                    initial={{ rotateY: -102, opacity: 0.15 }}
                                    animate={{ rotateY: 0, opacity: 1 }}
                                    transition={{ duration: 0.5, ease: [0.32, 0.08, 0.24, 1] }}
                                    onAnimationComplete={() =>
                                      handleFlipComplete(flipJob.key, flipJob.toIndex)
                                    }
                                  >
                                    <div className="tp-flip-face tp-flip-face--front">
                                      <AlbumPageContent
                                        item={toSpread.right}
                                        itemIndex={toSpread.rightIndex}
                                        side="right"
                                        lang={lang}
                                        labels={labels}
                                        categoryLabel={categoryLabel}
                                        bookSimilarLabel={labels.whatsappBook}
                                        onOpenLightbox={onOpenLightbox}
                                        interactive={false}
                                      />
                                    </div>
                                  </motion.div>
                                )}
                              </div>
                            )
                          )}
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  </motion.div>
                </motion.div>

                {totalSpreads > 1 && (
                  <footer className="tp-album-controls">
                    <button
                      type="button"
                      className="tp-album-nav-btn"
                      onClick={() => navigateToSpread(displayTargetIndex - 1)}
                      disabled={displayTargetIndex === 0}
                    >
                      <ChevronLeft size={18} aria-hidden="true" />
                      <span>{labels.prevPage}</span>
                    </button>

                    <div className="tp-album-dots" aria-label="Album pages">
                      {spreads.map((sp, idx) => (
                        <button
                          key={sp.id}
                          type="button"
                          className={`tp-album-dot ${idx === displayTargetIndex ? 'is-active' : ''}`}
                          onClick={() => navigateToSpread(idx)}
                          aria-label={`${labels.pageOf} ${idx + 1}`}
                          aria-current={idx === displayTargetIndex ? 'page' : undefined}
                        />
                      ))}
                    </div>

                    <button
                      type="button"
                      className="tp-album-nav-btn tp-album-nav-btn--primary"
                      onClick={() => navigateToSpread(displayTargetIndex + 1)}
                      disabled={displayTargetIndex >= maxIndex}
                    >
                      <span>{labels.nextPage}</span>
                      <ChevronRight size={18} aria-hidden="true" />
                    </button>
                  </footer>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
