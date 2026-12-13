import { motion } from 'framer-motion';
import { fadeUpVariants, LUXURY_EASE, VIEWPORT_ONCE } from '../../utils/animations';
import './SectionHeading.css';

export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'center',
  id,
  className = '',
}) {
  return (
    <motion.header
      className={`section-heading section-heading--${align} ${className}`.trim()}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_ONCE}
    >
      {eyebrow && (
        <motion.p
          className="section-heading__eyebrow"
          variants={fadeUpVariants}
          custom={0}
        >
          <span className="section-heading__rule" aria-hidden="true" />
          <span>{eyebrow}</span>
          {align === 'center' && (
            <span className="section-heading__rule" aria-hidden="true" />
          )}
        </motion.p>
      )}
      <motion.h2
        id={id}
        className="section-heading__title"
        variants={fadeUpVariants}
        custom={0.08}
      >
        {title}
      </motion.h2>
      <motion.span
        className="section-heading__ornament"
        aria-hidden="true"
        initial={{ scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={VIEWPORT_ONCE}
        transition={{ duration: 0.75, delay: 0.14, ease: LUXURY_EASE }}
      />
      {description && (
        <motion.p
          className="section-heading__desc"
          variants={fadeUpVariants}
          custom={0.18}
        >
          {description}
        </motion.p>
      )}
    </motion.header>
  );
}
