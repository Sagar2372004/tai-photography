import { motion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import InstagramIcon from '../../assets/icons/InstagramIcon';
import Button from '../../components/Buttons/Button';
import SectionHeading from '../../components/SectionHeading/SectionHeading';
import { useLanguage } from '../../context/useLanguage';
import { STUDIO_INFO } from '../../data/studio';
import { TRANSLATIONS } from '../../data/translations';
import { buildWhatsAppUrl } from '../../utils/whatsapp';
import { fadeUpVariants, VIEWPORT_ONCE } from '../../utils/animations';
import './Testimonials.css';

export default function Testimonials() {
  const { lang } = useLanguage();
  const t = TRANSLATIONS[lang].testimonials;

  const feedbackWhatsappHref = buildWhatsAppUrl(
    lang === 'mr'
      ? 'नमस्कार ताई फोटोग्राफी, मी आमच्या फोटोशूटबद्दल अभिप्राय पाठवत आहे:'
      : 'Hello TAI Photography, I would like to share my experience/feedback:'
  );

  return (
    <section
      id="testimonials"
      className="section tp-testimonials"
      aria-labelledby="testimonials-heading"
    >
      <div className="container">
        <SectionHeading
          id="testimonials-heading"
          eyebrow={t.eyebrow}
          title={t.title}
          description={t.description}
        />

        <motion.div
          className="tp-testimonials__shell"
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
        >
          <div className="tp-testimonials__frame">
            <span className="tp-testimonials__corner tp-testimonials__corner--tl" aria-hidden="true" />
            <span className="tp-testimonials__corner tp-testimonials__corner--br" aria-hidden="true" />

            <motion.div className="tp-testimonials__honest-card" variants={fadeUpVariants} custom={0}>
              <h3 className="tp-testimonials__honest-title">{t.honestHeadline}</h3>
              <p className="tp-testimonials__honest-body">{t.honestBody}</p>

              <div className="tp-testimonials__honest-actions">
                <Button
                  href={feedbackWhatsappHref}
                  target="_blank"
                  variant="primary"
                  size="lg"
                  icon={MessageCircle}
                >
                  {t.sendReviewBtn}
                </Button>

                <Button
                  href={STUDIO_INFO.instagramUrl}
                  target="_blank"
                  variant="outline"
                  size="lg"
                  icon={InstagramIcon}
                >
                  {t.instagramBtn}
                </Button>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
