import { useEffect, useState } from 'react';
import { Languages, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import BrandLogo from '../BrandLogo/BrandLogo';
import Button from '../Buttons/Button';
import { useLanguage } from '../../context/useLanguage';
import { TRANSLATIONS } from '../../data/translations';
import { buildWhatsAppUrl, WHATSAPP_DEFAULT_MESSAGES } from '../../utils/whatsapp';
import { LUXURY_EASE } from '../../utils/animations';
import './Navbar.css';

export default function Navbar() {
  const { lang, toggleLang } = useLanguage();
  const t = TRANSLATIONS[lang];

  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { id: 'home', label: t.nav.home },
    { id: 'about', label: t.nav.about },
    { id: 'services', label: t.nav.services },
    { id: 'portfolio', label: t.nav.portfolio },
    { id: 'testimonials', label: t.nav.testimonials },
    { id: 'contact', label: t.nav.contact },
  ];

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 36);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;

    const sectionIds = ['home', 'about', 'services', 'portfolio', 'testimonials', 'contact'];
    const observed = new Set();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-38% 0px -50% 0px',
        threshold: 0.01,
      }
    );

    const observeAvailableSections = () => {
      sectionIds.forEach((id) => {
        const el = document.getElementById(id);
        if (el && !observed.has(el)) {
          observed.add(el);
          observer.observe(el);
        }
      });
    };

    observeAvailableSections();

    const mainEl = document.getElementById('main-content') || document.body;
    const mutationObserver = new MutationObserver(() => {
      observeAvailableSections();
    });
    mutationObserver.observe(mainEl, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const handleNavClick = (id) => {
    setActiveSection(id);
    setMobileOpen(false);
  };

  const whatsappHref = buildWhatsAppUrl(WHATSAPP_DEFAULT_MESSAGES[lang]);

  return (
    <>
      <header className={`tp-navbar ${isScrolled ? 'tp-navbar--scrolled' : ''}`}>
        <div className="container tp-navbar__inner">
          <a
            href="#home"
            className="tp-navbar__brand"
            aria-label="ताई फोटोग्राफी — मुख्यपृष्ठ (TAI Photography Home)"
            onClick={() => handleNavClick('home')}
          >
            <BrandLogo variant="mark" size="sm" />
          </a>

          <nav className="tp-navbar__nav" aria-label="Primary Navigation">
            <ul className="tp-navbar__links">
              {navLinks.map((link) => {
                const isActive = activeSection === link.id;
                return (
                  <li key={link.id}>
                    <a
                      href={`#${link.id}`}
                      className={`tp-navbar__link ${isActive ? 'is-active' : ''}`}
                      aria-current={isActive ? 'page' : undefined}
                      onClick={() => handleNavClick(link.id)}
                    >
                      {link.label}
                      {isActive && (
                        <motion.span
                          layoutId="navbar-active-indicator"
                          className="tp-navbar__indicator"
                          transition={{ duration: 0.35, ease: LUXURY_EASE }}
                        />
                      )}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="tp-navbar__actions">
            <button
              type="button"
              className="tp-lang-switch"
              onClick={toggleLang}
              aria-label={lang === 'mr' ? 'Switch language to English' : 'भाषा मराठीत बदला'}
              title={lang === 'mr' ? 'English मध्ये पहा' : 'मराठीत पहा'}
            >
              <Languages size={15} aria-hidden="true" />
              <span className={lang === 'mr' ? 'is-selected' : ''}>मराठी</span>
              <span className="tp-lang-switch__sep" aria-hidden="true">/</span>
              <span className={lang === 'en' ? 'is-selected' : ''}>EN</span>
            </button>

            <Button
              href={whatsappHref}
              target="_blank"
              variant="primary"
              size="sm"
              className="tp-navbar__cta"
            >
              {t.nav.bookNow}
            </Button>

            <button
              type="button"
              className="tp-navbar__burger"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation-drawer"
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              {mobileOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-navigation-drawer"
            className="tp-mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ duration: 0.38, ease: LUXURY_EASE }}
          >
            <div className="tp-mobile-drawer__header">
              <BrandLogo variant="mark" size="sm" />
              <button
                type="button"
                className="tp-mobile-drawer__close"
                aria-label="Close navigation menu"
                onClick={() => setMobileOpen(false)}
              >
                <X size={24} aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Mobile Menu">
              <ul className="tp-mobile-drawer__list">
                {navLinks.map((link, index) => (
                  <motion.li
                    key={link.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 + index * 0.04, duration: 0.32 }}
                  >
                    <a
                      href={`#${link.id}`}
                      className={`tp-mobile-drawer__link ${
                        activeSection === link.id ? 'is-active' : ''
                      }`}
                      onClick={() => handleNavClick(link.id)}
                    >
                      <span className="tp-mobile-drawer__index">0{index + 1}</span>
                      <span>{link.label}</span>
                    </a>
                  </motion.li>
                ))}
              </ul>
            </nav>

            <div className="tp-mobile-drawer__footer">
              <Button
                href={whatsappHref}
                target="_blank"
                variant="primary"
                size="lg"
                className="tp-mobile-drawer__cta"
                onClick={() => setMobileOpen(false)}
              >
                {t.hero.whatsappBtn}
              </Button>
              <a
                href="tel:+917058901539"
                className="tp-mobile-drawer__call-link"
                onClick={() => setMobileOpen(false)}
              >
                {t.hero.callBtn}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
