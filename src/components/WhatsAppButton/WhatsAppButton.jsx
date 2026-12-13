import { MessageCircle } from 'lucide-react';
import { useLanguage } from '../../context/useLanguage';
import { TRANSLATIONS } from '../../data/translations';
import { buildWhatsAppUrl, WHATSAPP_DEFAULT_MESSAGES } from '../../utils/whatsapp';
import './WhatsAppButton.css';

export default function WhatsAppButton() {
  const { lang } = useLanguage();
  const label = TRANSLATIONS[lang].floatingWhatsapp;
  const whatsappUrl = buildWhatsAppUrl(WHATSAPP_DEFAULT_MESSAGES[lang]);

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="floating-whatsapp"
      aria-label={label}
    >
      <span className="floating-whatsapp__pulse" aria-hidden="true" />
      <MessageCircle size={22} className="floating-whatsapp__icon" aria-hidden="true" />
      <span className="floating-whatsapp__label">{label}</span>
    </a>
  );
}
