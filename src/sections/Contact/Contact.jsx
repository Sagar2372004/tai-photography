import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, MapPin, MessageCircle, Phone, User } from 'lucide-react';
import InstagramIcon from '../../assets/icons/InstagramIcon';
import SectionHeading from '../../components/SectionHeading/SectionHeading';
import Button from '../../components/Buttons/Button';
import { useLanguage } from '../../context/useLanguage';
import { SERVICES } from '../../data/services';
import { STUDIO_INFO } from '../../data/studio';
import { TRANSLATIONS } from '../../data/translations';
import {
  buildBookingFormMessage,
  buildWhatsAppUrl,
  openWhatsAppChat,
  WHATSAPP_DEFAULT_MESSAGES,
  WHATSAPP_NUMBER,
  WHATSAPP_SECONDARY_NUMBER,
} from '../../utils/whatsapp';
import { fadeUpVariants, VIEWPORT_ONCE } from '../../utils/animations';
import './Contact.css';

export default function Contact() {
  const { lang } = useLanguage();
  const t = TRANSLATIONS[lang].contact;

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    serviceId: SERVICES[0]?.id || 'pre-wedding',
    eventDate: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (statusMessage) setStatusMessage('');
  };

  const validate = () => {
    const nextErrors = {};
    if (!formData.fullName.trim() || formData.fullName.trim().length < 2) {
      nextErrors.fullName = t.errName;
    }

    const digitsOnly = formData.phone.replace(/[^\d]/g, '');
    if (digitsOnly.length < 7) {
      nextErrors.phone = t.errPhone;
    }

    return nextErrors;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setStatusMessage(t.errSummary);
      return;
    }

    const selectedService = SERVICES.find((s) => s.id === formData.serviceId);
    const photographyType = selectedService?.[lang]?.title || SERVICES[0]?.[lang]?.title || '';

    const formattedMessage = buildBookingFormMessage(
      {
        ...formData,
        photographyType,
      },
      lang
    );
    openWhatsAppChat(formattedMessage, WHATSAPP_NUMBER);
    setStatusMessage(t.successMsg);
  };

  return (
    <section id="contact" className="section section--alt tp-contact" aria-labelledby="contact-heading">
      <div className="container">
        <SectionHeading
          id="contact-heading"
          eyebrow={t.eyebrow}
          title={t.title}
          description={t.description}
        />

        <div className="tp-contact__grid">
          <motion.div
            className="tp-contact__info"
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            variants={fadeUpVariants}
            custom={0}
          >
            <div className="tp-contact__cards">
              <div className="tp-contact__card">
                <div className="tp-contact__card-icon" aria-hidden="true">
                  <User size={18} />
                </div>
                <div>
                  <span className="tp-contact__card-label">{t.photographerLabel}</span>
                  <p className="tp-contact__card-value">
                    {lang === 'mr'
                      ? `${STUDIO_INFO.ownerNameMarathi} (${STUDIO_INFO.ownerName})`
                      : STUDIO_INFO.ownerName}
                  </p>
                  <p className="tp-contact__card-sub">
                    {STUDIO_INFO.marathiBrandName} • {STUDIO_INFO.brandName}
                  </p>
                </div>
              </div>

              <div className="tp-contact__card">
                <div className="tp-contact__card-icon" aria-hidden="true">
                  <Phone size={18} />
                </div>
                <div className="tp-contact__card-grow">
                  <span className="tp-contact__card-label">{t.phoneLabel}</span>
                  <div className="tp-contact__phone-list">
                    <div className="tp-contact__phone-row">
                      <a href={STUDIO_INFO.phonePrimaryHref} className="tp-contact__card-value">
                        {STUDIO_INFO.phonePrimaryDisplay}
                      </a>
                      <a href={STUDIO_INFO.phonePrimaryHref} className="tp-contact__wa-chip">
                        {t.callText}
                      </a>
                      <a
                        href={buildWhatsAppUrl(WHATSAPP_DEFAULT_MESSAGES[lang], WHATSAPP_NUMBER)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="tp-contact__wa-chip"
                      >
                        {t.whatsappText}
                      </a>
                    </div>

                    <div className="tp-contact__phone-row">
                      <a href={STUDIO_INFO.phoneSecondaryHref} className="tp-contact__card-value">
                        {STUDIO_INFO.phoneSecondaryDisplay}
                      </a>
                      <a href={STUDIO_INFO.phoneSecondaryHref} className="tp-contact__wa-chip">
                        {t.callText}
                      </a>
                      <a
                        href={buildWhatsAppUrl(
                          WHATSAPP_DEFAULT_MESSAGES[lang],
                          WHATSAPP_SECONDARY_NUMBER
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="tp-contact__wa-chip"
                      >
                        {t.whatsappText}
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              <div className="tp-contact__card">
                <div className="tp-contact__card-icon" aria-hidden="true">
                  <Mail size={18} />
                </div>
                <div>
                  <span className="tp-contact__card-label">{t.emailLabel}</span>
                  <a href={`mailto:${STUDIO_INFO.email}`} className="tp-contact__card-value">
                    {STUDIO_INFO.email}
                  </a>
                </div>
              </div>

              <div className="tp-contact__card">
                <div className="tp-contact__card-icon" aria-hidden="true">
                  <InstagramIcon size={18} />
                </div>
                <div>
                  <span className="tp-contact__card-label">{t.instagramLabel}</span>
                  <a
                    href={STUDIO_INFO.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="tp-contact__card-value"
                  >
                    @{STUDIO_INFO.instagramHandle}
                  </a>
                </div>
              </div>

              <div className="tp-contact__card">
                <div className="tp-contact__card-icon" aria-hidden="true">
                  <MapPin size={18} />
                </div>
                <div>
                  <span className="tp-contact__card-label">{t.serviceAreaLabel}</span>
                  <p className="tp-contact__card-value">{t.serviceAreaValue}</p>
                </div>
              </div>
            </div>

            <div className="tp-contact__whatsapp-box">
              <h3>{t.instantTitle}</h3>
              <p>{t.instantDesc}</p>
              <div className="tp-contact__instant-actions">
                <Button
                  href={buildWhatsAppUrl(WHATSAPP_DEFAULT_MESSAGES[lang], WHATSAPP_NUMBER)}
                  target="_blank"
                  variant="primary"
                  size="md"
                  icon={MessageCircle}
                >
                  {TRANSLATIONS[lang].hero.whatsappBtn}
                </Button>
                <Button
                  href={STUDIO_INFO.phonePrimaryHref}
                  variant="outline"
                  size="md"
                  icon={Phone}
                  showArrow={false}
                >
                  {STUDIO_INFO.phonePrimaryDisplay}
                </Button>
              </div>
            </div>
          </motion.div>

          <motion.form
            className="tp-contact__form"
            onSubmit={handleSubmit}
            noValidate
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            variants={fadeUpVariants}
            custom={0.12}
          >
            <div className="tp-form__header">
              <h3>{t.formTitle}</h3>
              <p>{t.formSubtitle}</p>
            </div>

            <div className="tp-form__row">
              <div className="tp-form__field">
                <label htmlFor="fullName">
                  {t.nameLabel} <span className="gold-text">*</span>
                </label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  placeholder={t.namePlaceholder}
                  value={formData.fullName}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.fullName)}
                  aria-describedby={errors.fullName ? 'fullName-error' : undefined}
                />
                {errors.fullName && (
                  <span id="fullName-error" className="tp-form__error" role="alert">
                    {errors.fullName}
                  </span>
                )}
              </div>

              <div className="tp-form__field">
                <label htmlFor="phone">
                  {t.phoneInputLabel} <span className="gold-text">*</span>
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder={t.phonePlaceholder}
                  value={formData.phone}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? 'phone-error' : undefined}
                />
                {errors.phone && (
                  <span id="phone-error" className="tp-form__error" role="alert">
                    {errors.phone}
                  </span>
                )}
              </div>
            </div>

            <div className="tp-form__row">
              <div className="tp-form__field">
                <label htmlFor="serviceId">
                  {t.typeLabel} <span className="gold-text">*</span>
                </label>
                <select
                  id="serviceId"
                  name="serviceId"
                  value={formData.serviceId}
                  onChange={handleChange}
                >
                  {SERVICES.map((service) => (
                    <option key={service.id} value={service.id}>
                      {service[lang].title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="tp-form__field">
                <label htmlFor="eventDate">{t.dateLabel}</label>
                <input
                  id="eventDate"
                  name="eventDate"
                  type="date"
                  value={formData.eventDate}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="tp-form__field">
              <label htmlFor="message">{t.messageLabel}</label>
              <textarea
                id="message"
                name="message"
                rows={4}
                placeholder={t.messagePlaceholder}
                value={formData.message}
                onChange={handleChange}
              />
            </div>

            {statusMessage && (
              <p className="tp-form__status" role="status" aria-live="polite">
                {statusMessage}
              </p>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              icon={MessageCircle}
              className="tp-form__submit"
            >
              {t.submitBtn}
            </Button>
          </motion.form>
        </div>
      </div>
    </section>
  );
}
