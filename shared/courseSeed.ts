export type CourseSeed = {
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
};

export const courseSeeds: CourseSeed[] = [
  {
    slug: 'photography-masterclass',
    number: '01',
    title: 'Photography Masterclass',
    category: 'Photography',
    tagline: 'Learn the language of the still image.',
    description:
      'Learn the fundamentals of photography, camera operation, exposure, composition, lighting, and visual storytelling.',
    overview:
      'A foundation in making photographs with intent. The course works through the camera, light and composition, then builds towards images that say something.',
    covers: [
      'Camera handling and manual controls',
      'Exposure: aperture, shutter speed and ISO',
      'Composition, framing and perspective',
      'Natural and studio lighting',
      'Visual storytelling and image selection',
    ],
    skills: [
      'Confident manual camera operation',
      'Reading light before pressing the shutter',
      'Building a frame with a clear subject',
      'Selecting and sequencing a set of images',
    ],
    audience: [
      'Complete beginners who want a structured start',
      'Hobby photographers who want consistent results',
      'Content creators who want stronger still images',
    ],
    practical:
      'The academy confirms the final schedule, session plan and batch dates. Practical work is central to the course.',
    image: '/assets/images/academy-04.jpg',
  },
  {
    slug: 'photoshop',
    number: '02',
    title: 'Photoshop',
    category: 'Editing',
    tagline: 'Finish the image you imagined.',
    description:
      'Develop image editing and photo-retouching skills using professional editing workflows.',
    overview:
      'From raw files to finished photographs. The course covers the editing tools and decisions that turn a capture into a polished image.',
    covers: [
      'Raw processing and colour correction',
      'Curves, levels and tonal control',
      'Retouching and skin work',
      'Selections, masks and composite basics',
      'Export and delivery for print and screen',
    ],
    skills: [
      'A repeatable editing workflow',
      'Correcting and grading colour with control',
      'Retouching without losing texture',
      'Preparing images for different outputs',
    ],
    audience: [
      'Photographers who want to finish their own work',
      'Editors who want a stronger technical base',
      'Creators preparing a portfolio',
    ],
    practical:
      'Work happens on desktop editing stations in the academy studio. Session details and batch dates are confirmed by the academy.',
    image: '/assets/images/academy-07.jpg',
  },
  {
    slug: 'video-editing',
    number: '03',
    title: 'Video Editing',
    category: 'Editing',
    tagline: 'Shape footage into a story.',
    description:
      'Learn video editing, sequencing, storytelling, and post-production fundamentals.',
    overview:
      'An introduction to editing moving images: choosing takes, building rhythm, adding sound, and finishing a sequence that holds attention.',
    covers: [
      'Editing software and project setup',
      'Assembling and trimming a sequence',
      'Rhythm, pacing and transitions',
      'Sound, music and basic mixing',
      'Colour and export settings',
    ],
    skills: [
      'Building a clear narrative from footage',
      'Editing to rhythm and emotion',
      'Working with audio and music',
      'Delivering files for social and broadcast',
    ],
    audience: [
      'Beginners entering video post-production',
      'Photographers moving into motion work',
      'Content creators who edit their own films',
    ],
    practical:
      'Sessions use the academy editing lab. The academy confirms software, schedule and batch details.',
    image: '/assets/images/academy-01.jpg',
  },
  {
    slug: 'cinematography-masterclass',
    number: '04',
    title: 'Cinematography Masterclass',
    category: 'Cinematography',
    tagline: 'Light, movement and the moving frame.',
    description:
      'Explore visual storytelling, camera movement, framing, lighting, and cinematic composition.',
    overview:
      'A study of how a moving image is designed. The course looks at the camera as a storytelling tool, from the first framing decision to the final look.',
    covers: [
      'Shot design and visual grammar',
      'Camera movement and support',
      'Cinematic lighting',
      'Lenses, depth and perspective',
      'Scene coverage and continuity',
    ],
    skills: [
      'Planning a scene visually',
      'Designing light for mood and clarity',
      'Moving the camera with purpose',
      'Shooting coverage that edits well',
    ],
    audience: [
      'Filmmakers building a visual language',
      'Photographers moving into motion',
      'Wedding and commercial video creators',
    ],
    practical:
      'Practical exercises are carried out with academy equipment and on location. Schedule and batch details are confirmed by the academy.',
    image: '/assets/images/academy-wide-02.jpg',
  },
  {
    slug: 'newborn-photography',
    number: '05',
    title: 'Newborn Photography',
    category: 'Specialised photography',
    tagline: 'Patience, safety and gentle light.',
    description:
      'Explore newborn photography techniques, creative compositions, and professional studio practices.',
    overview:
      'A specialist course on photographing newborns. The focus is on a calm, safe studio, soft light, and compositions that keep the baby comfortable.',
    covers: [
      'Studio warmth, comfort and safety',
      'Soft lighting for newborn skin',
      'Posing and wrapping basics',
      'Props, textures and colour palettes',
      'Working with parents during a session',
    ],
    skills: [
      'Setting up a calm newborn studio',
      'Shaping soft, even light',
      'Composing simple, timeless frames',
      'Handling a session with care and patience',
    ],
    audience: [
      'Portrait photographers adding newborn work',
      'Studio owners expanding their services',
      'Parents-turned-photographers building a specialism',
    ],
    practical:
      'The academy confirms the studio requirements, schedule and batch details. Newborn sessions are handled with strict attention to safety.',
    image: '/assets/images/lens-still.jpg',
  },
  {
    slug: 'drone-photography',
    number: '06',
    title: 'Drone Photography',
    category: 'Specialised photography',
    tagline: 'See the scene from above.',
    description:
      'Discover aerial photography and the visual possibilities of drone-based content creation.',
    overview:
      'An introduction to making images from the air: flying with control, framing from height, and understanding what an aerial view adds to a story.',
    covers: [
      'Drone controls and safe operation',
      'Flight planning and local rules',
      'Aerial composition and altitude',
      'Photo and video capture settings',
      'Aerial sequences for films and events',
    ],
    skills: [
      'Safe, controlled flight',
      'Framing landscapes and events from above',
      'Capturing usable aerial footage',
      'Planning a shoot around light and location',
    ],
    audience: [
      'Photographers adding aerial views',
      'Wedding and event filmmakers',
      'Creators exploring location-based content',
    ],
    practical:
      'Equipment, permissions and flight locations are confirmed by the academy. Ask about drone requirements before you join.',
    image: '/assets/images/academy-wide-01.jpg',
  },
  {
    slug: 'mobile-cinematography',
    number: '07',
    title: 'Mobile Cinematography',
    category: 'Cinematography',
    tagline: 'The camera in your pocket, used properly.',
    description:
      'Learn to create better visual content using mobile cameras and practical filmmaking techniques.',
    overview:
      'A practical course on making cinematic work with a phone. Composition, light, movement and sound do most of the work, not the device.',
    covers: [
      'Manual camera settings on a phone',
      'Stable movement with simple support',
      'Lighting for mobile sensors',
      'Recording clean audio',
      'Shooting and editing a short film',
    ],
    skills: [
      'Controlling exposure and focus by hand',
      'Creating cinematic movement',
      'Getting usable sound on location',
      'Completing a short piece end to end',
    ],
    audience: [
      'Beginners who want to start with a phone',
      'Social media creators',
      'Small business owners making their own content',
    ],
    practical:
      'Bring a phone that can shoot video. The academy confirms the session plan and batch dates.',
    image: '/assets/images/academy-08.jpg',
  },
];
