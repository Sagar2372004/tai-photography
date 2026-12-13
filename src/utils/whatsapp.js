/**
 * Central WhatsApp Configuration & Booking Helper for TAI PHOTOGRAPHY.
 * Verified Phone: 7058901539 | Alternative Phone: 7218901539
 */
export const WHATSAPP_NUMBER = '917058901539';
export const WHATSAPP_SECONDARY_NUMBER = '917218901539';

export const WHATSAPP_DEFAULT_MESSAGES = {
  mr: 'नमस्कार गौरव पवार (ताई फोटोग्राफी), मला फोटोशूट बुकिंगबद्दल माहिती हवी आहे.',
  en: 'Hello Gaurav Pawar (TAI Photography), I would like to enquire about booking a photoshoot.',
};

export const WHATSAPP_DEFAULT_MESSAGE = WHATSAPP_DEFAULT_MESSAGES.mr;

/**
 * Generates a WhatsApp click-to-chat URL with an encoded message.
 * @param {string} [message]
 * @param {string} [targetNumber]
 * @returns {string}
 */
export function buildWhatsAppUrl(
  message = WHATSAPP_DEFAULT_MESSAGE,
  targetNumber = WHATSAPP_NUMBER
) {
  const sanitizedNumber = String(targetNumber).replace(/[^\d]/g, '');
  const fallbackTarget = sanitizedNumber.length >= 10 ? sanitizedNumber : WHATSAPP_NUMBER;
  const encodedText = encodeURIComponent(message);
  return `https://wa.me/${fallbackTarget}?text=${encodedText}`;
}

/**
 * Opens WhatsApp in a new secure browser tab.
 * @param {string} [message]
 * @param {string} [targetNumber]
 */
export function openWhatsAppChat(
  message = WHATSAPP_DEFAULT_MESSAGE,
  targetNumber = WHATSAPP_NUMBER
) {
  const url = buildWhatsAppUrl(message, targetNumber);
  window.open(url, '_blank', 'noopener,noreferrer');
}

/**
 * Builds a structured service enquiry message in Marathi or English.
 * @param {string} serviceTitle
 * @param {'mr'|'en'} [lang]
 * @returns {string}
 */
export function buildServiceEnquiryMessage(serviceTitle, lang = 'mr') {
  if (lang === 'en') {
    return [
      'Hello TAI Photography,',
      `I am interested in *${serviceTitle}*.`,
      'Please share booking availability and package details.',
    ].join('\n');
  }

  return [
    'नमस्कार ताई फोटोग्राफी (गौरव पवार),',
    `मला *${serviceTitle}* बद्दल माहिती व बुकिंग करायचे आहे.`,
    'कृपया तारीख उपलब्धता आणि पॅकेजची माहिती कळवावी.',
  ].join('\n');
}

/**
 * Builds a formatted WhatsApp booking message from the Contact form fields.
 * @param {{ fullName: string, phone: string, photographyType: string, eventDate: string, message: string }} formData
 * @param {'mr'|'en'} [lang]
 * @returns {string}
 */
export function buildBookingFormMessage(
  { fullName, phone, photographyType, eventDate, message },
  lang = 'mr'
) {
  if (lang === 'en') {
    const lines = [
      '*New Photoshoot Booking Enquiry — TAI Photography*',
      `• Name: ${fullName.trim()}`,
      `• Mobile Number: ${phone.trim()}`,
      `• Service Type: ${photographyType}`,
      `• Event Date: ${eventDate || 'To be decided'}`,
    ];
    if (message && message.trim()) lines.push(`• Details / Village: ${message.trim()}`);
    return lines.join('\n');
  }

  const lines = [
    '*नवीन फोटोग्राफी बुकिंग चौकशी — ताई फोटोग्राफी*',
    `• नाव: ${fullName.trim()}`,
    `• मोबाईल नंबर: ${phone.trim()}`,
    `• फोटोशूट प्रकार: ${photographyType}`,
    `• कार्यक्रमाची तारीख: ${eventDate || 'ठरवायची आहे'}`,
  ];

  if (message && message.trim()) {
    lines.push(`• संदेश / गाव व पत्ता: ${message.trim()}`);
  }

  return lines.join('\n');
}
