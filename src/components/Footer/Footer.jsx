import { ArrowUp, Mail, MessageCircle, Phone, Sparkles, User } from 'lucide-react';
import InstagramIcon from '../../assets/icons/InstagramIcon';
import BrandLogo from '../BrandLogo/BrandLogo';
import { useLanguage } from '../../context/useLanguage';
import { STUDIO_INFO } from '../../data/studio';
import { SERVICES } from '../../data/services';
import { TRANSLATIONS } from '../../data/translations';
import { buildWhatsAppUrl, WHATSAPP_DEFAULT_MESSAGES } from '../../utils/whatsapp';
import './Footer.css';

export default function Footer({ onReplayIntro }) {
  const { lang } = useLanguage();
  const t = TRANSLATIONS[lang].footer;
  const nav = TRANSLATIONS[lang].nav;
  const currentYear = new Date().getFullYear();

  const quickLinks = [
    { href: '#home', label: nav.home },
    { href: '#about', label: nav.about },
    { href: '#services', label: nav.services },
    { href: '#portfolio', label: nav.portfolio },
    { href: '#testimonials', label: nav.testimonials },
    { href: '#faq', label: lang === 'mr' ? 'प्रश्नोत्तरे' : 'FAQ' },
    { href: '#contact', label: nav.contact },
  ];

  const scrollToTop = () => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <footer className="tp-footer">
      <div className="hairline-divider" aria-hidden="true" />
      <div className="container tp-footer__grid">
        <div className="tp-footer__brand-col">
          <div className="tp-footer__logos">
            <a href="#home" aria-label="TAI Photography Home">
              <BrandLogo variant="mark" size="md" />
            </a>
          </div>

          <p className="tp-footer__tagline">{t.tagline}</p>
          <p className="tp-footer__desc">{t.desc}</p>

          <div className="tp-footer__socials">
            <a
              href={STUDIO_INFO.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="tp-footer__social-link"
              aria-label="Instagram @tai_photography"
            >
              <InstagramIcon size={18} />
              <span>@{STUDIO_INFO.instagramHandle}</span>
            </a>

            <a
              href={buildWhatsAppUrl(WHATSAPP_DEFAULT_MESSAGES[lang])}
              target="_blank"
              rel="noopener noreferrer"
              className="tp-footer__social-link"
              aria-label="WhatsApp Booking"
            >
              <MessageCircle size={18} aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>

        <div className="tp-footer__col">
          <h3 className="tp-footer__heading">{t.quickLinks}</h3>
          <ul className="tp-footer__list">
            {quickLinks.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="tp-footer__link">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="tp-footer__col">
          <h3 className="tp-footer__heading">{t.servicesTitle}</h3>
          <ul className="tp-footer__list">
            {SERVICES.map((service) => (
              <li key={service.id}>
                <a href="#services" className="tp-footer__link">
                  {service[lang].title}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="tp-footer__col">
          <h3 className="tp-footer__heading">{t.contactTitle}</h3>
          <ul className="tp-footer__contact-list">
            <li>
              <User size={15} className="gold-text" aria-hidden="true" />
              <span>
                {lang === 'mr'
                  ? `${STUDIO_INFO.ownerNameMarathi} (${STUDIO_INFO.ownerName})`
                  : STUDIO_INFO.ownerName}
              </span>
            </li>
            <li>
              <Phone size={15} className="gold-text" aria-hidden="true" />
              <div>
                <a href={STUDIO_INFO.phonePrimaryHref} className="tp-footer__link">
                  {STUDIO_INFO.phonePrimaryDisplay}
                </a>
                <br />
                <a href={STUDIO_INFO.phoneSecondaryHref} className="tp-footer__link">
                  {STUDIO_INFO.phoneSecondaryDisplay}
                </a>
              </div>
            </li>
            <li>
              <Mail size={15} className="gold-text" aria-hidden="true" />
              <a href={`mailto:${STUDIO_INFO.email}`} className="tp-footer__link">
                {STUDIO_INFO.email}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="container tp-footer__bottom">
        <p className="tp-footer__copy">
          © {currentYear} {STUDIO_INFO.brandName} ({STUDIO_INFO.ownerName}). {t.rights}
        </p>

        <div className="tp-footer__bottom-actions">
          {onReplayIntro && (
            <button
              type="button"
              className="tp-footer__back-top"
              onClick={onReplayIntro}
            >
              <Sparkles size={14} aria-hidden="true" />
              <span>{lang === 'mr' ? 'प्रस्तावना पुन्हा पहा' : 'Replay Intro'}</span>
            </button>
          )}

          <button
            type="button"
            className="tp-footer__back-top"
            onClick={scrollToTop}
            aria-label={t.backToTop}
          >
            <span>{t.backToTop}</span>
            <ArrowUp size={15} aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
