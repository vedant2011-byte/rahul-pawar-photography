export type Course = {
  id: number;
  slug: string;
  number: string;
  title: string;
  category: string;
  tagline: string;
  description: string;
  overview: string;
  covers: string[];
  skills: string[];
  audience: string[];
  practical: string;
  image: string;
  media: string;
  published: boolean;
  sortOrder: number;
};

export type GalleryItem = {
  id: number;
  type: 'image' | 'video';
  src: string;
  poster: string;
  caption: string;
  category: string;
  published: boolean;
  sortOrder: number;
  createdAt: string;
};

export type ApplicationStatus =
  | 'New'
  | 'Contacted'
  | 'Follow-up'
  | 'Interested'
  | 'Admission Confirmed'
  | 'Closed';

export type Application = {
  id: number;
  ref: string;
  fullName: string;
  mobile: string;
  whatsapp: string;
  email: string;
  age: string;
  city: string;
  state: string;
  course: string;
  learningCategory: string;
  experience: string;
  usedCamera: string;
  learningGoal: string;
  reason: string;
  ownsDevice: string;
  preferredContact: string;
  questions: string;
  consent: boolean;
  status: ApplicationStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
};

export type ContactMessage = {
  id: number;
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
};

export type SiteContent = {
  brand: { name: string; fullName: string; tagline: string; description: string };
  contact: {
    phone: string;
    phoneDisplay: string;
    email: string;
    address: string;
    mapsQuery: string;
    hours: string;
  };
  social: { instagram: string; youtube: string; facebook: string };
  admissions: { open: boolean; availabilityNote: string; closedMessage: string };
  hero: {
    label: string;
    headline: string;
    subheadline: string;
    primaryCta: string;
    secondaryCta: string;
    location: string;
  };
  about: {
    eyebrow: string;
    headline: string;
    paragraphs: string[];
    quote: string;
    instructor: { name: string; role: string; bio: string; image: string; note: string };
  };
  why: { heading: string; intro: string; items: { title: string; text: string }[] };
  experience: { heading: string; intro: string; items: { title: string; text: string; image: string }[] };
  gallerySection: { heading: string; intro: string };
  contactSection: { heading: string; intro: string };
  faqs: { q: string; a: string }[];
  opening: { loadingText: string; identity: string };
  legal: { privacy: string[]; terms: string[] };
};

export const COURSE_CATEGORIES = [
  'Photography',
  'Editing',
  'Cinematography',
  'Specialised photography',
] as const;

export const GALLERY_CATEGORIES = [
  'Academy Film',
  'Portrait Photography',
  'Wedding Photography',
  'Product Photography',
  'Fashion Photography',
  'Cinematography',
  'Mobile Photography',
  'Newborn Photography',
  'Aerial Photography',
] as const;

export const APPLICATION_STATUSES: ApplicationStatus[] = [
  'New',
  'Contacted',
  'Follow-up',
  'Interested',
  'Admission Confirmed',
  'Closed',
];
