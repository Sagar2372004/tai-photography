import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, ChevronLeft, ChevronRight, Expand, LayoutGrid, X } from 'lucide-react';
import SectionHeading from '../../components/SectionHeading/SectionHeading';
import Tilt3D from '../../components/Tilt3D/Tilt3D';
import AlbumViewer from './AlbumViewer';
import { useLanguage } from '../../context/useLanguage';
import { GALLERY_CATEGORIES, GALLERY_ITEMS } from '../../data/gallery';
import { TRANSLATIONS } from '../../data/translations';
import { buildServiceEnquiryMessage, buildWhatsAppUrl } from '../../utils/whatsapp';
import { LUXURY_EASE } from '../../utils/animations';
import './Portfolio.css';

export default function Portfolio({ activeCategory = 'All', onCategoryChange }) {
  const { lang } = useLanguage();
  const t = TRANSLATIONS[lang].portfolio;

  const sectionRef = useRef(null);
  const [viewMode, setViewMode] = useState('album');
  const [hasOpenedAlbum, setHasOpenedAlbum] = useState(false);
  const [albumResetNonce, setAlbumResetNonce] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const closeButtonRef = useRef(null);
  const lastTriggerRef = useRef(null);

  const filteredItems = useMemo(() => {
    if (activeCategory === 'All') return GALLERY_ITEMS;
    return GALLERY_ITEMS.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  const activeItem = selectedIndex !== null ? filteredItems[selectedIndex] : null;

  const getCategoryLabel = useCallback(
    (catId) => {
      const found = GALLERY_CATEGORIES.find((c) => c.id === catId);
      return found ? found[lang] : catId;
    },
    [lang]
  );

  const openLightbox = useCallback((index, triggerEl) => {
    lastTriggerRef.current = triggerEl;
    setSelectedIndex(index);
  }, []);

  const closeLightbox = useCallback(() => {
    setSelectedIndex(null);
    window.requestAnimationFrame(() => {
      lastTriggerRef.current?.focus?.();
    });
  }, []);

  const showPrev = useCallback(() => {
    setSelectedIndex((prev) => {
      if (prev === null || filteredItems.length === 0) return null;
      return (prev - 1 + filteredItems.length) % filteredItems.length;
    });
  }, [filteredItems.length]);

  const showNext = useCallback(() => {
    setSelectedIndex((prev) => {
      if (prev === null || filteredItems.length === 0) return null;
      return (prev + 1) % filteredItems.length;
    });
  }, [filteredItems.length]);

  useEffect(() => {
    if (selectedIndex === null) return undefined;

    document.body.style.overflow = 'hidden';

    const onKeyDown = (event) => {
      if (event.key === 'Escape') closeLightbox();
      if (event.key === 'ArrowLeft') showPrev();
      if (event.key === 'ArrowRight') showNext();
    };

    window.addEventListener('keydown', onKeyDown);
    window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedIndex, closeLightbox, showPrev, showNext]);

  const handleFirstAutoOpen = useCallback(() => {
    setHasOpenedAlbum(true);
  }, []);

  const handleCategorySelect = (categoryId) => {
    setSelectedIndex(null);
    setAlbumResetNonce((n) => n + 1);
    onCategoryChange?.(categoryId);

    if (viewMode === 'album' && sectionRef.current) {
      const sectionTop = sectionRef.current.getBoundingClientRect().top + window.scrollY;
      if (window.scrollY > sectionTop + 24) {
        window.scrollTo({ top: sectionTop, behavior: 'smooth' });
      }
    }
  };

  const viewLabels =
    lang === 'mr'
      ? { album: 'फोटो अल्बम', grid: 'सर्व गॅलरी' }
      : { album: 'Photo Album', grid: 'Gallery Grid' };

  const headerAndFilters = (
    <div className="tp-portfolio__top-controls">
      <div className="tp-portfolio__top-row">
        <SectionHeading
          id="portfolio-heading"
          eyebrow={t.eyebrow}
          title={t.title}
          description={viewMode === 'album' ? undefined : t.description}
          className="tp-portfolio__heading"
        />

        <div className="tp-portfolio__mode-bar">
          <div className="tp-portfolio__mode-switch" role="group" aria-label="Gallery View Mode">
            <button
              type="button"
              className={`tp-portfolio__mode-btn ${viewMode === 'album' ? 'is-active' : ''}`}
              onClick={() => setViewMode('album')}
            >
              <BookOpen size={15} aria-hidden="true" />
              <span>{viewLabels.album}</span>
            </button>
            <button
              type="button"
              className={`tp-portfolio__mode-btn ${viewMode === 'grid' ? 'is-active' : ''}`}
              onClick={() => setViewMode('grid')}
            >
              <LayoutGrid size={15} aria-hidden="true" />
              <span>{viewLabels.grid}</span>
            </button>
          </div>
        </div>
      </div>

      <div
        className="tp-portfolio__filters"
        role="tablist"
        aria-label={t.eyebrow}
      >
        {GALLERY_CATEGORIES.map((category) => {
          const isActive = activeCategory === category.id;
          return (
            <button
              key={category.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`tp-portfolio__filter-btn ${isActive ? 'is-active' : ''}`}
              onClick={() => handleCategorySelect(category.id)}
            >
              <span>{category[lang]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <section
      ref={sectionRef}
      id="portfolio"
      className={`section section--alt tp-portfolio ${
        viewMode === 'album' ? 'tp-portfolio--album' : ''
      }`}
      aria-labelledby="portfolio-heading"
    >
      {viewMode === 'album' ? (
        <AlbumViewer
          activeCategory={activeCategory}
          items={filteredItems}
          lang={lang}
          categoryLabel={getCategoryLabel(activeCategory)}
          hasOpenedOnce={hasOpenedAlbum}
          onFirstAutoOpen={handleFirstAutoOpen}
          resetNonce={albumResetNonce}
          isLightboxOpen={selectedIndex !== null}
          onOpenLightbox={openLightbox}
          topSlot={headerAndFilters}
        />
      ) : (
        <div className="container">
          {headerAndFilters}

          <div className="tp-portfolio__masonry">
            <AnimatePresence mode="popLayout">
              {filteredItems.map((item, index) => {
                const copy = item[lang];
                const catLabel = getCategoryLabel(item.category);
                return (
                  <motion.figure
                    key={`${activeCategory}-${item.id}`}
                    initial={{ opacity: 0, y: 20, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{
                      duration: 0.45,
                      delay: Math.min(index * 0.04, 0.28),
                      ease: LUXURY_EASE,
                    }}
                    className={`tp-portfolio__item tp-portfolio__item--${item.aspect}`}
                  >
                    <Tilt3D maxTilt={6.5} glareOpacity={0.16} scaleOnHover={1.018}>
                      <button
                        type="button"
                        className={`tp-portfolio__card-btn ${
                          item.isDiamond ? 'tp-portfolio__card-btn--diamond' : ''
                        }`}
                        onClick={(e) => openLightbox(index, e.currentTarget)}
                        aria-label={`${copy.title} (${catLabel})`}
                      >
                        <div className="tp-portfolio__img-wrap">
                          <img
                            src={item.image}
                            alt={copy.alt}
                            className="tp-portfolio__img"
                            width={item.width}
                            height={item.height}
                            loading="lazy"
                            decoding="async"
                          />
                        </div>

                        <div className="tp-portfolio__frame-line tp-depth-1" aria-hidden="true" />

                        <figcaption className="tp-portfolio__overlay tp-depth-2">
                          <div className="tp-portfolio__overlay-top">
                            <span className="tp-portfolio__cat">
                              {catLabel}
                              {item.isRealPosterPhoto ? ` • ${t.realBadge}` : ''}
                            </span>
                            <span className="tp-portfolio__zoom-icon" aria-hidden="true">
                              <Expand size={15} />
                            </span>
                          </div>
                          <div className="tp-portfolio__overlay-bottom">
                            <h3 className="tp-portfolio__title">{copy.title}</h3>
                            <p className="tp-portfolio__caption">{copy.caption}</p>
                          </div>
                        </figcaption>
                      </button>
                    </Tilt3D>
                  </motion.figure>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Accessible 3D-Depth Lightbox Viewer */}
      <AnimatePresence>
        {activeItem && (
          <motion.div
            className="tp-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={activeItem[lang].title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) closeLightbox();
            }}
          >
            <div className="tp-lightbox__toolbar">
              <div className="tp-lightbox__status">
                <span className="tp-lightbox__counter">
                  {String(selectedIndex + 1).padStart(2, '0')} /{' '}
                  {String(filteredItems.length).padStart(2, '0')}
                </span>
                <span className="tp-lightbox__divider" aria-hidden="true" />
                <span className="tp-lightbox__brand-label">TAI PHOTOGRAPHY</span>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                className="tp-lightbox__icon-btn"
                onClick={closeLightbox}
                aria-label="Close lightbox"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <div
              className="tp-lightbox__stage"
              onClick={(e) => {
                if (e.target === e.currentTarget) closeLightbox();
              }}
            >
              {filteredItems.length > 1 && (
                <button
                  type="button"
                  className="tp-lightbox__nav tp-lightbox__nav--prev"
                  onClick={showPrev}
                  aria-label="Previous photograph"
                >
                  <ChevronLeft size={24} aria-hidden="true" />
                </button>
              )}

              <motion.div
                key={activeItem.id}
                className="tp-lightbox__frame"
                initial={{ opacity: 0, scale: 0.96, rotateX: 3 }}
                animate={{ opacity: 1, scale: 1, rotateX: 0 }}
                exit={{ opacity: 0, scale: 0.96, rotateX: -3 }}
                transition={{ duration: 0.36, ease: LUXURY_EASE }}
              >
                <img
                  src={activeItem.image}
                  alt={activeItem[lang].alt}
                  className="tp-lightbox__img"
                />

                <div className="tp-lightbox__meta">
                  <div>
                    <span className="tp-lightbox__cat">
                      {getCategoryLabel(activeItem.category)}
                    </span>
                    <h3 className="tp-lightbox__title">{activeItem[lang].title}</h3>
                    <p className="tp-lightbox__caption">{activeItem[lang].caption}</p>
                  </div>
                  <a
                    href={buildWhatsAppUrl(
                      buildServiceEnquiryMessage(getCategoryLabel(activeItem.category), lang)
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="tp-lightbox__book-link"
                  >
                    {t.bookSimilar}
                  </a>
                </div>
              </motion.div>

              {filteredItems.length > 1 && (
                <button
                  type="button"
                  className="tp-lightbox__nav tp-lightbox__nav--next"
                  onClick={showNext}
                  aria-label="Next photograph"
                >
                  <ChevronRight size={24} aria-hidden="true" />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
