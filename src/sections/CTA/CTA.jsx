import { motion } from 'framer-motion';
import { MessageCircle, Phone } from 'lucide-react';
import Button from '../../components/Buttons/Button';
import GoldenParticles from '../../components/GoldenParticles/GoldenParticles';
import { useLanguage } from '../../context/useLanguage';
import { STUDIO_INFO } from '../../data/studio';
import { TRANSLATIONS } from '../../data/translations';
import { buildWhatsAppUrl, WHATSAPP_DEFAULT_MESSAGES } from '../../utils/whatsapp';
import { fadeUpVariants, VIEWPORT_ONCE } from '../../utils/animations';
import './CTA.css';

export default function CTA() {
  const { lang } = useLanguage();
  const t = TRANSLATIONS[lang].cta;
  const whatsappUrl = buildWhatsAppUrl(WHATSAPP_DEFAULT_MESSAGES[lang]);

  return (
    <section className="section tp-cta" aria-label={t.title}>
      <div className="container">
        <motion.div
          className="tp-cta__banner"
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
        >
          <GoldenParticles density={22} className="tp-cta__particles" />
          <div className="tp-cta__inner-border" aria-hidden="true" />
          <motion.span className="tp-cta__eyebrow" variants={fadeUpVariants} custom={0}>
            {t.eyebrow}
          </motion.span>
          <motion.h2 className="tp-cta__title" variants={fadeUpVariants} custom={0.08}>
            {t.title}
          </motion.h2>
          <motion.p className="tp-cta__desc" variants={fadeUpVariants} custom={0.16}>
            {t.description}
          </motion.p>
          <motion.div className="tp-cta__actions" variants={fadeUpVariants} custom={0.24}>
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
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
