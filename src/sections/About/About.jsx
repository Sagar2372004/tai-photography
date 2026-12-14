import { motion, useReducedMotion } from 'framer-motion';
import SectionHeading from '../../components/SectionHeading/SectionHeading';
import Button from '../../components/Buttons/Button';
import { useLanguage } from '../../context/useLanguage';
import { TRANSLATIONS } from '../../data/translations';
import { buildWhatsAppUrl, WHATSAPP_DEFAULT_MESSAGES } from '../../utils/whatsapp';
import { LUXURY_EASE, VIEWPORT_ONCE } from '../../utils/animations';
import './About.css';

export default function About() {
  const { lang } = useLanguage();
  const t = TRANSLATIONS[lang].about;
  const shouldReduceMotion = useReducedMotion();
  const enquiryHref = buildWhatsAppUrl(WHATSAPP_DEFAULT_MESSAGES[lang]);

  const photoMotionProps = shouldReduceMotion
    ? { initial: false }
    : {
        initial: { opacity: 0, scale: 0.96 },
        whileInView: { opacity: 1, scale: 1 },
        viewport: VIEWPORT_ONCE,
        transition: { duration: 0.85, ease: LUXURY_EASE },
      };

  const getTextMotionProps = (delay = 0) =>
    shouldReduceMotion
      ? { initial: false }
      : {
          initial: { opacity: 0, y: 22 },
          whileInView: { opacity: 1, y: 0 },
          viewport: VIEWPORT_ONCE,
          transition: { duration: 0.7, delay, ease: LUXURY_EASE },
        };

  return (
    <section id="about" className="section section--alt tp-about" aria-labelledby="about-heading">
      <div className="container tp-about__grid">
        <motion.figure className="tp-about__figure" {...photoMotionProps}>
          <div className="tp-about__frame">
            <div className="tp-about__img-clip">
              <img
                src="/images/mr-bridal-modeling.webp"
                alt="ताई फोटोग्राफी — पारंपरिक मराठी वधू छायाचित्रण"
                className="tp-about__image"
                width={1000}
                height={1500}
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="tp-about__frame-corner" aria-hidden="true" />
          </div>

          <figcaption className="tp-about__caption">
            <span className="tp-about__caption-rule" aria-hidden="true" />
            <div className="tp-about__caption-text">
              <span className="tp-about__caption-name">{t.photographerName}</span>
              <span className="tp-about__caption-role">{t.photographerRole}</span>
            </div>
          </figcaption>
        </motion.figure>

        <div className="tp-about__content">
          <SectionHeading
            id="about-heading"
            eyebrow={t.eyebrow}
            title={t.title}
            align="left"
            className="tp-about__heading"
          />

          <div className="tp-about__copy">
            <motion.p className="tp-about__lead" {...getTextMotionProps(0.06)}>
              {t.intro}
            </motion.p>

            <motion.blockquote className="tp-about__quote" {...getTextMotionProps(0.14)}>
              {t.story}
            </motion.blockquote>

            <motion.ol className="tp-about__pillars" {...getTextMotionProps(0.22)}>
              {t.pillars.map((pillar) => (
                <li key={pillar.title} className="tp-about__pillar">
                  <span className="tp-about__numeral" aria-hidden="true">
                    {pillar.numeral}
                  </span>
                  <h3 className="tp-about__pillar-title">{pillar.title}</h3>
                  <p className="tp-about__pillar-text">{pillar.text}</p>
                </li>
              ))}
            </motion.ol>

            <motion.dl className="tp-about__highlights" {...getTextMotionProps(0.3)}>
              {t.highlights.map((item) => (
                <div key={item.label} className="tp-about__highlight-item">
                  <dt>{item.label}</dt>
                  <dd>{item.value}</dd>
                </div>
              ))}
            </motion.dl>

            <motion.div className="tp-about__cta" {...getTextMotionProps(0.36)}>
              <Button href={enquiryHref} target="_blank" variant="outline" size="md">
                {t.cta}
              </Button>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
