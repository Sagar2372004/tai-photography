import { motion } from 'framer-motion';
import { Award, Camera, Heart, PhoneCall } from 'lucide-react';
import SectionHeading from '../../components/SectionHeading/SectionHeading';
import { useLanguage } from '../../context/useLanguage';
import { STUDIO_COMMITMENTS } from '../../data/studio';
import { TRANSLATIONS } from '../../data/translations';
import {
  cardRevealVariants,
  staggerContainerVariants,
  VIEWPORT_ONCE,
} from '../../utils/animations';
import './Experience.css';

const COMMITMENT_ICONS = [Camera, Heart, PhoneCall, Award];

export default function Experience() {
  const { lang } = useLanguage();
  const t = TRANSLATIONS[lang].experience;

  return (
    <section
      id="experience"
      className="section section--alt tp-experience"
      aria-labelledby="experience-heading"
    >
      <div className="container">
        <SectionHeading
          id="experience-heading"
          eyebrow={t.eyebrow}
          title={t.title}
          description={t.description}
        />

        <motion.div
          className="tp-experience__grid"
          variants={staggerContainerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
        >
          {STUDIO_COMMITMENTS.map((item, idx) => {
            const Icon = COMMITMENT_ICONS[idx % COMMITMENT_ICONS.length];
            const copy = item[lang];
            return (
              <motion.article
                key={item.id}
                className="tp-stat-card"
                variants={cardRevealVariants}
              >
                <div className="tp-stat-card__icon" aria-hidden="true">
                  <Icon size={22} strokeWidth={1.6} />
                </div>
                <h3 className="tp-stat-card__title">{copy.title}</h3>
                <p className="tp-stat-card__subtitle">{copy.subtitle}</p>
              </motion.article>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
