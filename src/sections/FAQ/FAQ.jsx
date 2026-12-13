import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageCircle, Phone, Plus } from 'lucide-react';
import SectionHeading from '../../components/SectionHeading/SectionHeading';
import Button from '../../components/Buttons/Button';
import { useLanguage } from '../../context/useLanguage';
import { FAQS } from '../../data/faqs';
import { STUDIO_INFO } from '../../data/studio';
import { TRANSLATIONS } from '../../data/translations';
import { buildWhatsAppUrl, WHATSAPP_DEFAULT_MESSAGES } from '../../utils/whatsapp';
import { LUXURY_EASE } from '../../utils/animations';
import './FAQ.css';

export default function FAQ() {
  const { lang } = useLanguage();
  const t = TRANSLATIONS[lang].faq;
  const [openId, setOpenId] = useState(FAQS[0]?.id ?? null);

  const toggleItem = (id) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  const faqWhatsappUrl = buildWhatsAppUrl(WHATSAPP_DEFAULT_MESSAGES[lang]);

  return (
    <section id="faq" className="section section--alt tp-faq" aria-labelledby="faq-heading">
      <div className="container tp-faq__layout">
        <div className="tp-faq__intro">
          <SectionHeading
            id="faq-heading"
            eyebrow={t.eyebrow}
            title={t.title}
            description={t.description}
            align="left"
            className="tp-faq__heading"
          />

          <div className="tp-faq__concierge">
            <h3>{t.conciergeTitle}</h3>
            <p>{t.conciergeDesc}</p>
            <div className="tp-faq__concierge-actions">
              <Button
                href={faqWhatsappUrl}
                target="_blank"
                variant="primary"
                size="sm"
                icon={MessageCircle}
              >
                {t.askWhatsappBtn}
              </Button>
              <Button
                href={STUDIO_INFO.phonePrimaryHref}
                variant="outline"
                size="sm"
                icon={Phone}
                showArrow={false}
              >
                {t.callNowBtn}
              </Button>
            </div>
          </div>
        </div>

        <div className="tp-faq__list">
          {FAQS.map((item, index) => {
            const copy = item[lang];
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;
            const triggerId = `faq-trigger-${item.id}`;

            return (
              <div
                key={item.id}
                className={`tp-faq__item ${isOpen ? 'is-open' : ''}`}
              >
                <h3 className="tp-faq__question-wrap">
                  <button
                    id={triggerId}
                    type="button"
                    className="tp-faq__trigger"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleItem(item.id)}
                  >
                    <span className="tp-faq__index">0{index + 1}</span>
                    <span className="tp-faq__question">{copy.question}</span>
                    <span className="tp-faq__icon" aria-hidden="true">
                      <Plus size={17} />
                    </span>
                  </button>
                </h3>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={triggerId}
                      className="tp-faq__panel"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.36, ease: LUXURY_EASE }}
                    >
                      <p className="tp-faq__answer">{copy.answer}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
