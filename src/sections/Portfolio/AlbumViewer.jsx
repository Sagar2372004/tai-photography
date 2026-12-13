import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Expand,
  MessageCircle,
  X,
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

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return reduced;
}

/**
 * Renders one printed sheet inside the open 3D wedding photobook.
 * Uses object-fit: contain inside an archival textured album mat so zero
 * details of wedding photographs are ever cropped, stretched, or distorted.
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

      {/* Uncropped full-photograph presentation inside archival sheet */}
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

      {/* Dedicated Editorial Caption Strip Below Photo (never overlaps subjects) */}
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
  items,
  lang,
  categoryLabel,
  isOpen,
  onOpenAlbum,
  onCloseAlbum,
  isLightboxOpen,
  onOpenLightbox,
}) {
  const isMobile = useIsMobileAlbum();
  const prefersReducedMotion = usePrefersReducedMotion();
  const closeModalBtnRef = useRef(null);
  const coverBtnRef = useRef(null);
  const flipSeqRef = useRef(0);
  const dragStartXRef = useRef(null);

  const [spreadIndex, setSpreadIndex] = useState(0);
  const [flipJob, setFlipJob] = useState(null);
  const [showOpeningFlap, setShowOpeningFlap] = useState(false);

  // Build spreads: 1 photo per page on mobile, 2 photos side-by-side on tablet/desktop
  const spreads = useMemo(() => {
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

  const triggerFlip = useCallback(
    (rawTarget) => {
      if (showOpeningFlap) return;
      const target = Math.max(0, Math.min(maxIndex, rawTarget));
      const currentAnchor = flipJob ? Math.min(flipJob.toIndex, maxIndex) : safeSpreadIndex;
      if (target === currentAnchor) return;

      if (prefersReducedMotion) {
        setFlipJob(null);
        setSpreadIndex(target);
        return;
      }

      flipSeqRef.current += 1;
      setSpreadIndex(currentAnchor);
      setFlipJob({
        key: flipSeqRef.current,
        fromIndex: currentAnchor,
        toIndex: target,
        direction: target > currentAnchor ? 'next' : 'prev',
      });
    },
    [flipJob, maxIndex, prefersReducedMotion, safeSpreadIndex, showOpeningFlap]
  );

  const handleFlipComplete = useCallback(
    (completedKey, targetIdx) => {
      if (!flipJob || flipJob.key !== completedKey) return;
      setSpreadIndex(Math.min(targetIdx, maxIndex));
      setFlipJob(null);
    },
    [flipJob, maxIndex]
  );

  // Keyboard navigation & focus management while album is open
  useEffect(() => {
    if (!isOpen) return undefined;

    if (!isLightboxOpen) {
      window.requestAnimationFrame(() => {
        closeModalBtnRef.current?.focus();
      });
    }

    const onKeyDown = (event) => {
      if (isLightboxOpen) return;
      if (event.key === 'Escape') {
        setFlipJob(null);
        setShowOpeningFlap(false);
        onCloseAlbum?.();
      }
      if (event.key === 'ArrowLeft') {
        triggerFlip(displayTargetIndex - 1);
      }
      if (event.key === 'ArrowRight') {
        triggerFlip(displayTargetIndex + 1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isLightboxOpen, displayTargetIndex, onCloseAlbum, triggerFlip]);

  const handleOpen = () => {
    setFlipJob(null);
    setSpreadIndex(0);
    setShowOpeningFlap(!prefersReducedMotion);
    onOpenAlbum?.();
  };

  const handleClose = () => {
    setFlipJob(null);
    setShowOpeningFlap(false);
    onCloseAlbum?.();
    window.requestAnimationFrame(() => {
      coverBtnRef.current?.focus?.();
    });
  };

  // Drag & touch swipe gestures across pages
  const handleTouchStart = (e) => {
    dragStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    if (dragStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? null;
    const startX = dragStartXRef.current;
    dragStartXRef.current = null;
    if (endX === null) return;
    const dx = endX - startX;
    if (dx < -40) triggerFlip(displayTargetIndex + 1);
    if (dx > 40) triggerFlip(displayTargetIndex - 1);
  };

  const handlePointerDown = (e) => {
    if (e.pointerType === 'touch') return;
    if (e.target.closest('button, a')) return;
    dragStartXRef.current = e.clientX;
  };

  const handlePointerUp = (e) => {
    if (e.pointerType === 'touch') return;
    if (dragStartXRef.current === null) return;
    const dx = e.clientX - dragStartXRef.current;
    dragStartXRef.current = null;
    if (dx < -48) triggerFlip(displayTargetIndex + 1);
    if (dx > 48) triggerFlip(displayTargetIndex - 1);
  };

  const leadPhoto = items.find((it) => it.aspect === 'landscape') || items[0];
  const underPhoto = items.find((it) => it.id !== leadPhoto.id) || leadPhoto;

  const labels =
    lang === 'mr'
      ? {
          openAlbum: 'अल्बम उघडा',
          photosWord: 'फोटो',
          coverTitle: 'ताई फोटोग्राफी फोटो अल्बम',
          coverSub:
            'लग्न व सोहळ्यांचा खराखुरा फोटो अल्बम उघडण्यासाठी क्लिक करा आणि पाने पलटून पहा.',
          closeAlbum: 'अल्बम बंद करा',
          prevPage: 'मागील पान',
          nextPage: 'पुढील पान',
          pageOf: 'पान',
          endCardTitle: 'ताई फोटोग्राफी • गौरव पवार',
          endCardDesc:
            'तुमच्याही खास सोहळ्याचा असाच सुंदर फोटो अल्बम बनवण्यासाठी आजच संपर्क करा.',
          tapZoom: 'फोटो मोठा पहा',
          whatsappBook: 'WhatsApp वर बुकिंग करा',
        }
      : {
          openAlbum: 'Open Album',
          photosWord: 'Photos',
          coverTitle: 'TAI Photography Wedding Album',
          coverSub:
            'Click to open the 3D hardcover wedding album and turn full pages cleanly.',
          closeAlbum: 'Close Album',
          prevPage: 'Previous Page',
          nextPage: 'Next Page',
          pageOf: 'Page',
          endCardTitle: 'TAI Photography • Gaurav Pawar',
          endCardDesc:
            'Book your wedding, pre-wedding, or family celebration to craft a timeless album like this.',
          tapZoom: 'View Full Photo',
          whatsappBook: 'Book on WhatsApp',
        };

  if (!items.length) return null;

  const whatsappUrl = buildWhatsAppUrl(buildServiceEnquiryMessage(categoryLabel, lang));

  // Determine resting / base spreads underneath any turning sheet
  const isFlipping = Boolean(flipJob);
  const fromSpread = flipJob ? spreads[Math.min(flipJob.fromIndex, maxIndex)] : null;
  const toSpread = flipJob ? spreads[Math.min(flipJob.toIndex, maxIndex)] : null;
  const restingSpread = spreads[safeSpreadIndex];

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

  return (
    <div className="tp-album-wrap">
      {/* 1. Centered Big 3D Hardcover Stacked Wedding Photobook */}
      <div className="tp-album-cover-stage">
        <div className="tp-album-cover-glow" aria-hidden="true" />

        {/* Second Angled Photobook Underneath */}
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

        {/* Main 3D Hardcover Album Cover with Subtle Floating Motion on Desktop */}
        <motion.button
          ref={coverBtnRef}
          type="button"
          className="tp-album-cover-card"
          onClick={handleOpen}
          aria-label={`${categoryLabel} — ${labels.openAlbum}`}
          animate={
            prefersReducedMotion || isMobile
              ? undefined
              : { y: [0, -6, 0] }
          }
          transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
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

              <span className="tp-album-cover-card__cta">
                <BookOpen size={18} aria-hidden="true" />
                <span>{labels.openAlbum}</span>
              </span>
            </div>
          </div>

          <div className="tp-album-physical-foreedge" aria-hidden="true" />
        </motion.button>
      </div>

      {/* 2. Openable 3D Realistic Wedding Photobook Modal */}
      {isOpen && restingSpread && (
        <div
          className="tp-album-modal"
          role="dialog"
          aria-modal="true"
          aria-label={`${categoryLabel} — ${labels.coverTitle}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) handleClose();
          }}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {!prefersReducedMotion && !isMobile && (
            <GoldenParticles density={16} className="tp-album-modal__particles" />
          )}

          <div className="tp-album-modal__shell">
            {/* Top Toolbar */}
            <header className="tp-album-modal__header">
              <div className="tp-album-modal__title-group">
                <span className="tp-album-badge">
                  <BookOpen size={15} aria-hidden="true" />
                  <span>{categoryLabel}</span>
                </span>
                <span className="tp-album-page-counter">
                  {labels.pageOf} {String(displayTargetIndex + 1).padStart(2, '0')} /{' '}
                  {String(totalSpreads).padStart(2, '0')}
                </span>
              </div>

              <div className="tp-album-modal__header-actions">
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

                <button
                  ref={closeModalBtnRef}
                  type="button"
                  className="tp-album-close-btn"
                  onClick={handleClose}
                >
                  <X size={16} aria-hidden="true" />
                  <span>{labels.closeAlbum}</span>
                </button>
              </div>
            </header>

            {/* Open Book Frame with Realistic Opening Animation */}
            <div className={`tp-photobook-table ${isMobile ? 'is-mobile' : ''}`}>
              <motion.div
                className="tp-photobook-cover-frame"
                initial={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : isMobile
                      ? { scale: 0.96, opacity: 0.7 }
                      : { x: '-22%', scale: 0.88, opacity: 0.7 }
                }
                animate={{ x: '0%', scale: 1, opacity: 1 }}
                transition={{ duration: isMobile ? 0.55 : 0.78, ease: LUXURY_EASE }}
              >
                {/* Stacked Multi-Page Thickness Edges */}
                {!isMobile && (
                  <div className="tp-photobook-stack tp-photobook-stack--left" aria-hidden="true" />
                )}
                <div className="tp-photobook-stack tp-photobook-stack--right" aria-hidden="true" />
                <div className="tp-photobook-stack tp-photobook-stack--bottom" aria-hidden="true">
                  {!isMobile && <span className="tp-photobook-notch" />}
                </div>

                {/* 3D Inside Pages + Spine-Hinged Opening Front Cover + Turning Pages */}
                <div
                  className={`tp-photobook-stage ${isMobile ? 'is-single' : ''}`}
                  onPointerDown={handlePointerDown}
                  onPointerUp={handlePointerUp}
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

                      {/* 3D Spine-Rotating Hardcover Opening Flap (Desktop/Tablet) */}
                      {showOpeningFlap && (
                        <motion.div
                          className="tp-opening-cover-flap"
                          aria-hidden="true"
                          initial={{ rotateY: 0, opacity: 1 }}
                          animate={{ rotateY: -180, opacity: [1, 1, 1, 0] }}
                          transition={{
                            duration: 0.84,
                            times: [0, 0.6, 0.85, 1],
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
                      {flipJob && flipJob.direction === 'next' && fromSpread && toSpread && (
                        <motion.div
                          key={flipJob.key}
                          className="tp-flip-sheet tp-flip-sheet--next"
                          initial={{ rotateY: 0 }}
                          animate={{ rotateY: -180 }}
                          transition={{ duration: 0.62, ease: [0.32, 0.08, 0.24, 1] }}
                          onAnimationComplete={() => handleFlipComplete(flipJob.key, flipJob.toIndex)}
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
                              animate={{ opacity: 0.55 }}
                              transition={{ duration: 0.31 }}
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
                              initial={{ opacity: 0.55 }}
                              animate={{ opacity: 0 }}
                              transition={{ duration: 0.31, delay: 0.31 }}
                              aria-hidden="true"
                            />
                          </div>
                        </motion.div>
                      )}

                      {/* Turning Page Sheet Backward */}
                      {flipJob && flipJob.direction === 'prev' && fromSpread && toSpread && (
                        <motion.div
                          key={flipJob.key}
                          className="tp-flip-sheet tp-flip-sheet--prev"
                          initial={{ rotateY: 0 }}
                          animate={{ rotateY: 180 }}
                          transition={{ duration: 0.62, ease: [0.32, 0.08, 0.24, 1] }}
                          onAnimationComplete={() => handleFlipComplete(flipJob.key, flipJob.toIndex)}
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
                              animate={{ opacity: 0.55 }}
                              transition={{ duration: 0.31 }}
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
                              initial={{ opacity: 0.55 }}
                              animate={{ opacity: 0 }}
                              transition={{ duration: 0.31, delay: 0.31 }}
                              aria-hidden="true"
                            />
                          </div>
                        </motion.div>
                      )}
                    </>
                  ) : (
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

                      {showOpeningFlap && (
                        <motion.div
                          className="tp-opening-cover-flap tp-opening-cover-flap--mobile"
                          aria-hidden="true"
                          initial={{ rotateY: 0, opacity: 1 }}
                          animate={{ rotateY: -108, opacity: [1, 1, 0] }}
                          transition={{ duration: 0.65, times: [0, 0.65, 1], ease: LUXURY_EASE }}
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
                          onAnimationComplete={() => handleFlipComplete(flipJob.key, flipJob.toIndex)}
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
                          onAnimationComplete={() => handleFlipComplete(flipJob.key, flipJob.toIndex)}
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
                  )}
                </div>
              </motion.div>
            </div>

            {/* Bottom Page Turn Buttons */}
            <footer className="tp-album-controls">
              <button
                type="button"
                className="tp-album-nav-btn"
                onClick={() => triggerFlip(displayTargetIndex - 1)}
                disabled={displayTargetIndex === 0}
              >
                <ChevronLeft size={20} aria-hidden="true" />
                <span>{labels.prevPage}</span>
              </button>

              <div className="tp-album-dots" aria-label="Album pages">
                {spreads.map((sp, idx) => (
                  <button
                    key={sp.id}
                    type="button"
                    className={`tp-album-dot ${idx === displayTargetIndex ? 'is-active' : ''}`}
                    onClick={() => triggerFlip(idx)}
                    aria-label={`${labels.pageOf} ${idx + 1}`}
                    aria-current={idx === displayTargetIndex ? 'page' : undefined}
                  />
                ))}
              </div>

              <button
                type="button"
                className="tp-album-nav-btn tp-album-nav-btn--primary"
                onClick={() => triggerFlip(displayTargetIndex + 1)}
                disabled={displayTargetIndex >= maxIndex}
              >
                <span>{labels.nextPage}</span>
                <ChevronRight size={20} aria-hidden="true" />
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
}
