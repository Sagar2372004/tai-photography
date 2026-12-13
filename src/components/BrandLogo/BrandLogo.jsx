import { useLanguage } from '../../context/useLanguage';
import './BrandLogo.css';

/**
 * Renders the user's Black & Gold TAI Photography logo, switching
 * automatically between Marathi (ताई फोटोग्राफी) and English (TAI PHOTOGRAPHY).
 */
export default function BrandLogo({
  variant = 'mark',
  size = 'md',
  className = '',
  langOverride,
}) {
  const { lang: contextLang } = useLanguage();
  const activeLang = langOverride || contextLang;

  if (variant === 'banner') {
    const src =
      activeLang === 'en'
        ? '/images/tai-gold-banner-en.webp'
        : '/images/tai-gold-banner-mr.webp';
    const alt =
      activeLang === 'en'
        ? 'TAI Photography — Capture Your Special Moments'
        : 'ताई फोटोग्राफी — तुमच्या आयुष्यातील खास क्षण कायमचे जपून ठेवा';

    return (
      <span className={`tp-brand-logo tp-brand-logo--banner tp-brand-logo--${size} ${className}`.trim()}>
        <img
          src={src}
          alt={alt}
          className="tp-brand-logo__img"
          width={1024}
          height={512}
        />
      </span>
    );
  }

  const src =
    activeLang === 'en'
      ? '/images/tai-gold-mark-en.webp'
      : '/images/tai-gold-mark-mr.webp';
  const alt =
    activeLang === 'en'
      ? 'TAI Photography Logo'
      : 'ताई फोटोग्राफी लोगो';

  return (
    <span className={`tp-brand-logo tp-brand-logo--mark tp-brand-logo--${size} ${className}`.trim()}>
      <img
        src={src}
        alt={alt}
        className="tp-brand-logo__img"
        width={670}
        height={282}
      />
    </span>
  );
}
