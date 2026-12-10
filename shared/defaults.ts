import type { SiteContent } from './types';

export const ACADEMY = {
  name: 'फोटोवाला',
  fullName: 'Rahul Pawar School of Photography',
  phone: '+918668358291',
  phoneDisplay: '+91 8668358291',
  address: 'Aishwaryam One Mall, Kalbhor Nagar, Chinchwad, Pune, Maharashtra, India',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Aishwaryam+One+Mall+Kalbhor+Nagar+Chinchwad+Pune+Maharashtra',
};

export const defaultContent: SiteContent = {
  brand: {
    name: 'फोटोवाला',
    fullName: 'Rahul Pawar School of Photography',
    tagline: 'School of Photography',
    description:
      'A photography and cinematography academy in Chinchwad, Pune. Practical education in photography, editing and visual storytelling.',
  },
  contact: {
    phone: ACADEMY.phone,
    phoneDisplay: ACADEMY.phoneDisplay,
    email: '',
    address: ACADEMY.address,
    mapsQuery: 'Aishwaryam One Mall Kalbhor Nagar Chinchwad Pune Maharashtra',
    hours: '',
  },
  social: { instagram: '', youtube: '', facebook: '' },
  admissions: {
    open: true,
    availabilityNote: 'Admission enquiries are open. The academy team will confirm batch details when they contact you.',
    closedMessage:
      'Admission enquiries are paused at the moment. Please contact the academy directly and the team will help you.',
  },
  hero: {
    label: 'RAHUL PAWAR SCHOOL OF PHOTOGRAPHY',
    headline: 'SEE THE WORLD DIFFERENTLY.\nLEARN TO CAPTURE IT.',
    subheadline:
      'Learn photography, cinematography and visual storytelling through practical creative education.',
    primaryCta: 'EXPLORE COURSES',
    secondaryCta: 'APPLY FOR ADMISSION',
    location: 'Chinchwad, Pune',
  },
  about: {
    eyebrow: 'THE ACADEMY',
    headline: 'MORE THAN LEARNING PHOTOGRAPHY. LEARNING TO SEE.',
    paragraphs: [
      'फोटोवाला — Rahul Pawar School of Photography is a creative academy in Chinchwad, Pune for people who want to make images with intent.',
      'The academy brings photography, cinematography, editing and visual storytelling into one practical learning environment. Students work with cameras, light, frames, timing and post-production.',
      'The focus is simple: learn by doing. Observe closely, make frames, review them, and build a way of seeing that stays with you.',
    ],
    quote: 'A camera records light. An academy teaches you what to look for.',
    instructor: {
      name: 'Rahul Pawar',
      role: 'Founder',
      bio: 'The instructor profile is being finalised by the academy. For information about the teaching team, contact the academy directly.',
      image: '/assets/images/instructor.jpg',
      note: 'Profile details awaiting confirmation. This section is editable from the admin dashboard.',
    },
  },
  why: {
    heading: 'HOW THE ACADEMY TEACHES',
    intro: 'A learning approach built around the camera, the frame and the edit.',
    items: [
      {
        title: 'Practical first',
        text: 'Sessions are built around shooting, reviewing and improving real frames, not only theory.',
      },
      {
        title: 'Photography and cinematography',
        text: 'Still images and moving images are taught together, so storytelling skills carry across both.',
      },
      {
        title: 'Editing and post-production',
        text: 'Photoshop, video editing and finishing are part of the creative process, not an afterthought.',
      },
      {
        title: 'Specialist subjects',
        text: 'Newborn, drone and mobile cinematography open up different ways to make visual work.',
      },
      {
        title: 'A creative environment',
        text: 'Learn in a studio setting in Chinchwad with other people who care about images.',
      },
      {
        title: 'A way of seeing',
        text: 'The goal is judgement: knowing what to include, what to leave out, and when to press the shutter.',
      },
    ],
  },
  experience: {
    heading: 'THE LEARNING EXPERIENCE',
    intro:
      'What a student can expect to work with at the academy. Exact sessions and schedules are confirmed by the academy.',
    items: [
      {
        title: 'Camera and equipment practice',
        text: 'Understand the camera, its controls and how each choice changes the image.',
        image: '/assets/images/academy-04.jpg',
      },
      {
        title: 'Light and composition',
        text: 'Work with direction, quality and colour of light, and build frames with intention.',
        image: '/assets/images/academy-05.jpg',
      },
      {
        title: 'Studio and on-location sessions',
        text: 'Practice in controlled light and in real locations with real subjects.',
        image: '/assets/images/academy-wide-01.jpg',
      },
      {
        title: 'Editing workflows',
        text: 'Move from camera files to finished images using professional retouching methods.',
        image: '/assets/images/academy-07.jpg',
      },
      {
        title: 'Cinematography practice',
        text: 'Explore camera movement, framing, sequencing and visual continuity.',
        image: '/assets/images/academy-wide-02.jpg',
      },
      {
        title: 'Creative projects',
        text: 'Build a body of work that shows how you see, not only what you know.',
        image: '/assets/images/academy-02.jpg',
      },
    ],
  },
  gallerySection: {
    heading: 'THE BEST WAY TO SHOW WHAT YOU LEARN IS TO CREATE.',
    intro:
      'Work published by the academy and its students. New images are added as they are completed and approved.',
  },
  contactSection: {
    heading: 'COME AND SEE THE ACADEMY',
    intro: 'For course details, batch information and admission guidance, speak to the academy team directly.',
  },
  faqs: [
    {
      q: 'Who can join the photography courses?',
      a: 'The academy welcomes beginners as well as people who already make images and want to improve. Contact the academy with your background and the team will suggest a suitable course.',
    },
    {
      q: 'Do beginners need prior photography experience?',
      a: 'No prior experience is required for the photography foundation. The academy will confirm the right starting point for you.',
    },
    {
      q: 'Which courses are available?',
      a: 'Photography Masterclass, Photoshop, Video Editing, Cinematography Masterclass, Newborn Photography, Drone Photography and Mobile Cinematography.',
    },
    {
      q: 'Can I apply for more than one course?',
      a: 'Yes. Send one admission enquiry and mention the courses you are interested in. The academy team will guide you on the best combination.',
    },
    {
      q: 'How can I enquire about course fees?',
      a: 'Course fees, batch dates and duration are confirmed by the academy. Call +91 8668358291 or send an enquiry and the team will share the current details.',
    },
    {
      q: 'How do I contact the academy?',
      a: 'Call or message +91 8668358291, use the WhatsApp button on this website, or send the contact form. You can also submit an admission enquiry.',
    },
    {
      q: 'Where is the academy located?',
      a: 'Aishwaryam One Mall, Kalbhor Nagar, Chinchwad, Pune, Maharashtra, India.',
    },
    {
      q: 'How can I request admission information?',
      a: 'Use the Apply for Admission button, complete the short application, and the academy team will contact you using the details you provide.',
    },
  ],
  opening: {
    loadingText: 'PREPARING YOUR EXPERIENCE',
    identity: 'CHINCHWAD · PUNE',
  },
  legal: {
    privacy: [
      'This privacy policy explains how Rahul Pawar School of Photography handles the information you share through this website.',
      'We collect the details you enter in the admission enquiry and contact forms: your name, phone number, optional WhatsApp number, email address, city and the information you choose to share about your learning interests.',
      'This information is used only to respond to your enquiry, discuss courses and admission, and stay in contact about the academy. We do not sell your information.',
      'Admission enquiries and contact messages are stored in the academy database and can be viewed only by authorised academy administrators.',
      'If you want your enquiry details corrected or removed, contact the academy on +91 8668358291 and the team will help.',
      'This website does not set advertising cookies. Basic session storage is used to remember that the introduction film has been shown during your visit.',
    ],
    terms: [
      'The information on this website describes the academy and its courses. Course content, schedules, fees and admission decisions are confirmed directly by Rahul Pawar School of Photography.',
      'Course descriptions on this website are overviews. They are not a final syllabus, and they do not promise any certification, placement or outcome.',
      'Submitting an admission enquiry does not confirm admission. The academy will contact you to discuss the next steps.',
      'Images and films on this website belong to Rahul Pawar School of Photography. Please do not reproduce them without permission.',
      'For any question about these terms, contact the academy on +91 8668358291.',
    ],
  },
};
