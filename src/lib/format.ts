export const WHATSAPP_NUMBER = '+918668358291';
export const PHONE_NUMBER = '+918668358291';

export const waLink = (message: string) =>
  `https://wa.me/${WHATSAPP_NUMBER.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;

export const telLink = `tel:${PHONE_NUMBER}`;

export const courseEnquiryMessage = (course?: string) =>
  course
    ? `Hello, I am interested in the ${course} course at Rahul Pawar School of Photography. I would like to know more about the course and the admission process.`
    : 'Hello, I am interested in joining Rahul Pawar School of Photography. I would like to know more about the available courses and admission process.';

export const applicationWhatsAppMessage = (ref: string, name: string, course: string) =>
  `Hello, I submitted an admission enquiry on the Rahul Pawar School of Photography website.\n\nName: ${name}\nCourse: ${course}\nReference: ${ref}\n\nI would like to know the next steps.`;

export const formatDate = (iso: string) => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const formatDateTime = (iso: string) => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return `${formatDate(iso)} · ${date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`;
};

export const scrollToHash = (hash: string) => {
  if (!hash) return;
  const target = document.querySelector(hash);
  if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
};
