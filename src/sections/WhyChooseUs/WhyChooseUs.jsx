import { motion } from 'framer-motion';
import { Aperture, Clock, Eye, HeartHandshake, Sliders, Sparkles } from 'lucide-react';
import SectionHeading from '../../components/SectionHeading/SectionHeading';
import Tilt3D from '../../components/Tilt3D/Tilt3D';
import { useLanguage } from '../../context/useLanguage';
import { WHY_CHOOSE_US } from '../../data/studio';
import { TRANSLATIONS } from '../../data/translations';
import {
  cardRevealVariants,
  staggerContainerVariants,
  VIEWPORT_ONCE,
} from '../../utils/animations';
import './WhyChooseUs.css';

const ICON_MAP = {
  Aperture,
  Eye,
  Sliders,
  Sparkles,
  HeartHandshake,
  Clock,
};

export default function WhyChooseUs() {
  const { lang } = useLanguage();
  const t = TRANSLATIONS[lang].whyUs;

  return (
    <section id="why-us" className="section tp-why" aria-labelledby="why-heading">
      <div className="container">
        <SectionHeading
          id="why-heading"
          eyebrow={t.eyebrow}
          title={t.title}
          description={t.description}
        />

        <motion.div
          className="tp-why__grid"
          variants={staggerContainerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
        >
          {WHY_CHOOSE_US.map((pillar, index) => {
            const Icon = ICON_MAP[pillar.icon] || Sparkles;
            const copy = pillar[lang];
            return (
              <motion.div
                key={pillar.id}
                className="tp-why-card-wrap"
                variants={cardRevealVariants}
              >
                <Tilt3D maxTilt={5} glareOpacity={0.11} scaleOnHover={1.012}>
                  <article className="tp-why-card">
                    <div className="tp-why-card__head tp-depth-1">
                      <div className="tp-why-card__icon" aria-hidden="true">
                        <Icon size={21} strokeWidth={1.6} />
                      </div>
                      <span className="tp-why-card__num" aria-hidden="true">
                        0{index + 1}
                      </span>
                    </div>
                    <h3 className="tp-why-card__title tp-depth-1">{copy.title}</h3>
                    <p className="tp-why-card__desc">{copy.description}</p>
                  </article>
                </Tilt3D>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
