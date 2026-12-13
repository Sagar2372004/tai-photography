import { motion } from 'framer-motion';
import { Camera } from 'lucide-react';
import BrandLogo from '../../components/BrandLogo/BrandLogo';
import SectionHeading from '../../components/SectionHeading/SectionHeading';
import Button from '../../components/Buttons/Button';
import Tilt3D from '../../components/Tilt3D/Tilt3D';
import { useLanguage } from '../../context/useLanguage';
import { TRANSLATIONS } from '../../data/translations';
import { buildWhatsAppUrl, WHATSAPP_DEFAULT_MESSAGES } from '../../utils/whatsapp';
import {
  fadeUpVariants,
  imageRevealVariants,
  VIEWPORT_ONCE,
} from '../../utils/animations';
import './About.css';

export default function About() {
  const { lang } = useLanguage();
  const t = TRANSLATIONS[lang].about;
  const enquiryHref = buildWhatsAppUrl(WHATSAPP_DEFAULT_MESSAGES[lang]);

  return (
    <section id="about" className="section section--alt tp-about" aria-labelledby="about-heading">
      <div className="container tp-about__grid">
        <motion.div
          className="tp-about__media"
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          variants={imageRevealVariants}
        >
          <Tilt3D maxTilt={7} glareOpacity={0.18} scaleOnHover={1.018}>
            <div className="tp-about__4d-aura" aria-hidden="true" />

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
              <div className="tp-about__frame-corner tp-depth-1" aria-hidden="true" />
              <span className="tp-about__tick tp-about__tick--tl tp-depth-2" aria-hidden="true" />
              <span className="tp-about__tick tp-about__tick--br tp-depth-2" aria-hidden="true" />

              <div className="tp-about__logo-badge tp-depth-3">
                <BrandLogo variant="mark" size="sm" />
              </div>
            </div>

            {/* 4D Floating Multi-Depth Accent Frames */}
            <div className="tp-about__float-mini tp-about__float-mini--tl tp-depth-3" aria-hidden="true">
              <img
                src="/images/mr-haldi.webp"
                alt=""
                width={200}
                height={133}
                loading="lazy"
                decoding="async"
              />
            </div>

            <div className="tp-about__float-mini tp-about__float-mini--tr tp-depth-2" aria-hidden="true">
              <img
                src="/images/mr-saree-portrait.webp"
                alt=""
                width={160}
                height={240}
                loading="lazy"
                decoding="async"
              />
            </div>

            <div className="tp-about__caption-card tp-depth-3">
              <div className="tp-about__caption-icon" aria-hidden="true">
                <Camera size={18} />
              </div>
              <div>
                <p className="tp-about__caption-title">{t.photographerName}</p>
                <p className="tp-about__caption-role">{t.photographerRole}</p>
              </div>
            </div>
          </Tilt3D>
        </motion.div>

        <div className="tp-about__content">
          <SectionHeading
            id="about-heading"
            eyebrow={t.eyebrow}
            title={t.title}
            align="left"
            className="tp-about__heading"
          />

          <motion.div
            className="tp-about__copy"
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
          >
            <motion.p className="tp-about__lead" variants={fadeUpVariants} custom={0.05}>
              {t.intro}
            </motion.p>

            <motion.p className="tp-about__placeholder-bio" variants={fadeUpVariants} custom={0.1}>
              {t.story}
            </motion.p>

            <motion.div className="tp-about__pillars" variants={fadeUpVariants} custom={0.16}>
              {t.pillars.map((pillar) => (
                <article key={pillar.title} className="tp-about__pillar">
                  <span className="tp-about__numeral" aria-hidden="true">
                    {pillar.numeral}
                  </span>
                  <h3>{pillar.title}</h3>
                  <p>{pillar.text}</p>
                </article>
              ))}
            </motion.div>

            <motion.dl className="tp-about__highlights" variants={fadeUpVariants} custom={0.22}>
              {t.highlights.map((item) => (
                <div key={item.label} className="tp-about__highlight-item">
                  <dt>{item.label}</dt>
                  <dd>{item.value}</dd>
                </div>
              ))}
            </motion.dl>

            <motion.div className="tp-about__cta" variants={fadeUpVariants} custom={0.28}>
              <Button href={enquiryHref} target="_blank" variant="outline" size="md">
                {t.cta}
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
