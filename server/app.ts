import express, { type Request, type Response, type NextFunction } from 'express';
import multer from 'multer';
import path from 'node:path';
import crypto from 'node:crypto';
import { env, emailConfigured } from './env';
import {
  ensureSeed,
  getContent,
  saveContent,
  listCourses,
  getCourseBySlug,
  upsertCourse,
  deleteCourse,
  listGallery,
  addGalleryItem,
  updateGalleryItem,
  deleteGalleryItem,
  findRecentDuplicate,
  createApplication,
  getApplication,
  listApplications,
  updateApplication,
  applicationStats,
  createContact,
  listContacts,
  markContactRead,
  findAdminByEmail,
  findAdminById,
  adminCount,
  createAdmin,
  updateAdminPassword,
} from './db';
import {
  hashPassword,
  verifyPassword,
  createSession,
  readSession,
  destroySession,
  requireAdmin,
  sessionCookie,
  clearSessionCookie,
} from './auth';
import {
  clean,
  cleanMultiline,
  normalisePhone,
  validateApplication,
  validateContact,
  slugify,
} from './validate';
import { notifyNewApplication, notifyContact, mailStatus } from './mailer';
import { APPLICATION_STATUSES, COURSE_CATEGORIES, type SiteContent } from '../shared/types';

ensureSeed();

/* ------------------------------ rate limits ------------------------------ */

const buckets = new Map<string, number[]>();
function rateLimited(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const hits = (buckets.get(key) || []).filter((time) => now - time < windowMs);
  hits.push(now);
  buckets.set(key, hits);
  return hits.length > limit;
}
setInterval(() => {
  const now = Date.now();
  for (const [key, hits] of buckets) {
    const fresh = hits.filter((time) => now - time < 60 * 60 * 1000);
    if (fresh.length === 0) buckets.delete(key);
    else buckets.set(key, fresh);
  }
}, 10 * 60 * 1000).unref();

/* -------------------------------- uploads -------------------------------- */

const allowedImage = new Map([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
  ['image/avif', '.avif'],
]);
const allowedVideo = new Map([
  ['video/mp4', '.mp4'],
  ['video/webm', '.webm'],
  ['video/quicktime', '.mov'],
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, env.uploadsDir),
  filename: (_req, file, cb) => {
    const ext = allowedImage.get(file.mimetype) || allowedVideo.get(file.mimetype) || path.extname(file.originalname);
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext.toLowerCase()}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 60 * 1024 * 1024, files: 2 },
  fileFilter: (_req, file, cb) => {
    if (allowedImage.has(file.mimetype) || allowedVideo.has(file.mimetype)) cb(null, true);
    else cb(new Error('Only JPG, PNG, WebP, AVIF, MP4, WebM or MOV files are allowed.'));
  },
});

const secureCookie = () => env.isProd && env.siteUrl.startsWith('https://');
const clientKey = (req: Request) => `${req.ip || 'unknown'}`;
const honeypotTripped = (body: Record<string, unknown>) => Boolean(clean(body.company, 80));
const publicPath = (file?: Express.Multer.File) => (file ? `/uploads/${file.filename}` : '');

export const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(express.json({ limit: '512kb' }));

app.use(
  '/uploads',
  express.static(env.uploadsDir, {
    maxAge: '30d',
    setHeaders: (res) => res.setHeader('X-Content-Type-Options', 'nosniff'),
  }),
);

/* ------------------------------- public API ------------------------------- */

app.get('/api/content', (_req, res) => {
  res.json({ content: getContent(), emailConfigured });
});

app.get('/api/courses', (_req, res) => {
  res.json({ courses: listCourses() });
});

app.get('/api/courses/:slug', (req, res) => {
  const course = getCourseBySlug(req.params.slug);
  if (!course || !course.published) {
    res.status(404).json({ ok: false, error: 'Course not found.' });
    return;
  }
  const others = listCourses().filter((item) => item.slug !== course.slug);
  const related = [
    ...others.filter((item) => item.category === course.category),
    ...others.filter((item) => item.category !== course.category),
  ].slice(0, 3);
  res.json({ course, related });
});

app.get('/api/gallery', (_req, res) => {
  res.json({ items: listGallery() });
});

app.post('/api/admissions', async (req, res) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  if (honeypotTripped(body)) {
    res.status(400).json({ ok: false, error: 'Submission rejected.' });
    return;
  }
  if (rateLimited(`admission:${clientKey(req)}`, 6, 10 * 60 * 1000)) {
    res.status(429).json({ ok: false, error: 'Too many attempts. Please wait a few minutes and try again.' });
    return;
  }
  const content = getContent();
  if (!content.admissions.open) {
    res.status(403).json({ ok: false, error: content.admissions.closedMessage });
    return;
  }
  const courses = listCourses().map((course) => course.title);
  const errors = validateApplication(body, courses);
  if (errors.length > 0) {
    res.status(400).json({ ok: false, error: 'Please check the form and try again.', errors });
    return;
  }

  const mobile = normalisePhone(body.mobile);
  const course = clean(body.course, 120);
  const duplicate = findRecentDuplicate(mobile, course);
  if (duplicate) {
    res.json({
      ok: true,
      duplicate: true,
      application: duplicate,
      emailSent: false,
      message: 'This enquiry was already received. Our team has your details.',
    });
    return;
  }

  const application = createApplication({
    fullName: clean(body.fullName, 120),
    mobile,
    whatsapp: normalisePhone(body.whatsapp),
    email: clean(body.email, 254),
    age: clean(body.age, 40),
    city: clean(body.city, 80),
    state: clean(body.state, 80),
    course,
    learningCategory: clean(body.learningCategory, 80),
    experience: clean(body.experience, 40),
    usedCamera: clean(body.usedCamera, 40),
    learningGoal: cleanMultiline(body.learningGoal, 1200),
    reason: cleanMultiline(body.reason, 1500),
    ownsDevice: clean(body.ownsDevice, 200),
    preferredContact: clean(body.preferredContact, 20),
    questions: cleanMultiline(body.questions, 1200),
    consent: body.consent === true,
  });

  let emailSent: boolean[] = [];
  try {
    emailSent = await notifyNewApplication(application);
  } catch (error) {
    console.error('Email notification failed:', error);
  }

  res.status(201).json({
    ok: true,
    duplicate: false,
    application,
    emailSent,
    message: 'Application received.',
  });
});

app.post('/api/contact', async (req, res) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  if (honeypotTripped(body)) {
    res.status(400).json({ ok: false, error: 'Submission rejected.' });
    return;
  }
  if (rateLimited(`contact:${clientKey(req)}`, 5, 10 * 60 * 1000)) {
    res.status(429).json({ ok: false, error: 'Too many messages. Please wait a few minutes and try again.' });
    return;
  }
  const errors = validateContact(body);
  if (errors.length > 0) {
    res.status(400).json({ ok: false, error: 'Please check the form and try again.', errors });
    return;
  }
  const message = {
    name: clean(body.name, 120),
    phone: normalisePhone(body.phone),
    email: clean(body.email, 254),
    subject: clean(body.subject, 160),
    message: cleanMultiline(body.message, 3000),
  };
  createContact(message);
  try {
    if (emailConfigured) await notifyContact({ id: 0, status: 'New', createdAt: new Date().toISOString(), ...message });
  } catch (error) {
    console.error('Contact email failed:', error);
  }
  res.status(201).json({ ok: true, message: 'Message received.' });
});

/* --------------------------------- admin --------------------------------- */

app.post('/api/admin/login', (req, res) => {
  if (rateLimited(`login:${clientKey(req)}`, 10, 15 * 60 * 1000)) {
    res.status(429).json({ ok: false, error: 'Too many sign-in attempts. Please wait 15 minutes.' });
    return;
  }
  const email = clean(req.body?.email, 254).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const admin = findAdminByEmail(email);
  if (!admin || !verifyPassword(password, admin.password_hash)) {
    res.status(401).json({ ok: false, error: 'Email or password is not correct.' });
    return;
  }
  const { token, expiresAt } = createSession(admin.id);
  res.setHeader('Set-Cookie', sessionCookie(token, expiresAt, secureCookie()));
  res.json({ ok: true, admin: { email: admin.email } });
});

app.post('/api/admin/logout', (req, res) => {
  const session = readSession(req);
  if (session) destroySession(session.token);
  res.setHeader('Set-Cookie', clearSessionCookie(secureCookie()));
  res.json({ ok: true });
});

app.get('/api/admin/session', (req, res) => {
  const session = readSession(req);
  res.json({ authenticated: Boolean(session) });
});

app.use('/api/admin', requireAdmin);

app.get('/api/admin/overview', (_req, res) => {
  res.json({
    stats: applicationStats(),
    email: mailStatus(),
    content: { admissionsOpen: getContent().admissions.open },
  });
});

app.get('/api/admin/applications', (req, res) => {
  const filters = {
    q: clean(req.query.q, 100) || undefined,
    course: clean(req.query.course, 120) || undefined,
    status: clean(req.query.status, 40) || undefined,
    from: clean(req.query.from, 10) || undefined,
    to: clean(req.query.to, 10) || undefined,
  };
  res.json({ applications: listApplications(filters) });
});

app.get('/api/admin/applications.csv', (req, res) => {
  const rows = listApplications({
    q: clean(req.query.q, 100) || undefined,
    course: clean(req.query.course, 120) || undefined,
    status: clean(req.query.status, 40) || undefined,
    from: clean(req.query.from, 10) || undefined,
    to: clean(req.query.to, 10) || undefined,
  });
  const headers = [
    'Reference',
    'Status',
    'Name',
    'Mobile',
    'WhatsApp',
    'Email',
    'Age',
    'City',
    'State',
    'Course',
    'Experience',
    'Used camera',
    'Goal',
    'Reason',
    'Preferred contact',
    'Questions',
    'Admin notes',
    'Submitted',
  ];
  const escape = (value: string) => `"${String(value ?? '').replace(/"/g, '""')}"`;
  const lines = [headers.join(',')];
  for (const row of rows) {
    lines.push(
      [
        row.ref,
        row.status,
        row.fullName,
        row.mobile,
        row.whatsapp,
        row.email,
        row.age,
        row.city,
        row.state,
        row.course,
        row.experience,
        row.usedCamera,
        row.learningGoal,
        row.reason,
        row.preferredContact,
        row.questions,
        row.notes,
        row.createdAt,
      ]
        .map(escape)
        .join(','),
    );
  }
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="admissions-${new Date().toISOString().slice(0, 10)}.csv"`);
  res.send(`\uFEFF${lines.join('\r\n')}`);
});

app.get('/api/admin/applications/:id', (req, res) => {
  const application = getApplication(Number(req.params.id));
  if (!application) {
    res.status(404).json({ ok: false, error: 'Application not found.' });
    return;
  }
  res.json({ application });
});

app.patch('/api/admin/applications/:id', (req, res) => {
  const status = clean(req.body?.status, 40);
  const notes = typeof req.body?.notes === 'string' ? req.body.notes.slice(0, 4000) : undefined;
  if (status && !APPLICATION_STATUSES.includes(status as (typeof APPLICATION_STATUSES)[number])) {
    res.status(400).json({ ok: false, error: 'Unknown status.' });
    return;
  }
  const application = updateApplication(Number(req.params.id), { status: status || undefined, notes });
  if (!application) {
    res.status(404).json({ ok: false, error: 'Application not found.' });
    return;
  }
  res.json({ ok: true, application });
});

app.get('/api/admin/courses', (_req, res) => {
  res.json({ courses: listCourses(true), categories: COURSE_CATEGORIES });
});

app.post('/api/admin/courses', (req, res) => {
  const title = clean(req.body?.title, 120);
  if (!title) {
    res.status(400).json({ ok: false, error: 'Course title is required.' });
    return;
  }
  const category = clean(req.body?.category, 60);
  if (!COURSE_CATEGORIES.includes(category as (typeof COURSE_CATEGORIES)[number])) {
    res.status(400).json({ ok: false, error: 'Choose a valid course category.' });
    return;
  }
  const slug = slugify(clean(req.body?.slug, 80) || title);
  if (!slug) {
    res.status(400).json({ ok: false, error: 'Give the course a valid URL slug.' });
    return;
  }
  upsertCourse({ slug, title, category, tagline: clean(req.body?.tagline, 160), description: cleanMultiline(req.body?.description, 600) });
  res.status(201).json({ ok: true, courses: listCourses(true) });
});

app.put('/api/admin/courses/:id', (req, res) => {
  const body = req.body ?? {};
  const title = clean(body.title, 120);
  if (!title) {
    res.status(400).json({ ok: false, error: 'Course title is required.' });
    return;
  }
  const category = clean(body.category, 60);
  if (!COURSE_CATEGORIES.includes(category as (typeof COURSE_CATEGORIES)[number])) {
    res.status(400).json({ ok: false, error: 'Choose a valid course category.' });
    return;
  }
  const asList = (value: unknown) =>
    Array.isArray(value) ? value.map((item) => clean(item, 300)).filter(Boolean).slice(0, 20) : [];
  upsertCourse({
    id: Number(req.params.id),
    slug: slugify(clean(body.slug, 80) || title),
    number: clean(body.number, 4),
    title,
    category,
    tagline: clean(body.tagline, 200),
    description: cleanMultiline(body.description, 800),
    overview: cleanMultiline(body.overview, 2000),
    covers: asList(body.covers),
    skills: asList(body.skills),
    audience: asList(body.audience),
    practical: cleanMultiline(body.practical, 1200),
    image: clean(body.image, 400),
    media: clean(body.media, 400),
    published: body.published !== false,
    sortOrder: Number(body.sortOrder) || 0,
  });
  res.json({ ok: true, courses: listCourses(true) });
});

app.delete('/api/admin/courses/:id', (req, res) => {
  deleteCourse(Number(req.params.id));
  res.json({ ok: true, courses: listCourses(true) });
});

app.get('/api/admin/gallery', (_req, res) => {
  res.json({ items: listGallery(true) });
});

app.post('/api/admin/upload', upload.single('file'), (req, res) => {
  const file = req.file;
  if (!file) {
    res.status(400).json({ ok: false, error: 'Choose an image to upload.' });
    return;
  }
  if (!allowedImage.has(file.mimetype)) {
    res.status(400).json({ ok: false, error: 'Only image files are allowed here.' });
    return;
  }
  res.json({ ok: true, url: publicPath(file) });
});

app.post(
  '/api/admin/gallery',
  upload.fields([
    { name: 'file', maxCount: 1 },
    { name: 'poster', maxCount: 1 },
  ]),
  (req, res) => {
    const files = req.files as Record<string, Express.Multer.File[]> | undefined;
    const file = files?.file?.[0];
    if (!file) {
      res.status(400).json({ ok: false, error: 'Choose an image or video to upload.' });
      return;
    }
    const isVideo = allowedVideo.has(file.mimetype);
    const category = clean(req.body?.category, 60) || 'Academy Film';
    addGalleryItem({
      type: isVideo ? 'video' : 'image',
      src: publicPath(file),
      poster: publicPath(files?.poster?.[0]),
      caption: clean(req.body?.caption, 240),
      category,
      published: req.body?.published !== 'false',
    });
    res.status(201).json({ ok: true, items: listGallery(true) });
  },
);

app.patch('/api/admin/gallery/:id', (req, res) => {
  updateGalleryItem(Number(req.params.id), {
    caption: typeof req.body?.caption === 'string' ? clean(req.body.caption, 240) : undefined,
    category: clean(req.body?.category, 60) || undefined,
    published: typeof req.body?.published === 'boolean' ? req.body.published : undefined,
    sortOrder: Number.isFinite(Number(req.body?.sortOrder)) ? Number(req.body.sortOrder) : undefined,
    poster: clean(req.body?.poster, 400) || undefined,
  });
  res.json({ ok: true, items: listGallery(true) });
});

app.delete('/api/admin/gallery/:id', (req, res) => {
  deleteGalleryItem(Number(req.params.id));
  res.json({ ok: true, items: listGallery(true) });
});

app.put('/api/admin/content', (req, res) => {
  const incoming = req.body?.content as SiteContent | undefined;
  if (!incoming || typeof incoming !== 'object') {
    res.status(400).json({ ok: false, error: 'Website content is missing.' });
    return;
  }
  if (!clean(incoming.hero?.headline, 400)) {
    res.status(400).json({ ok: false, error: 'The homepage headline cannot be empty.' });
    return;
  }
  incoming.admissions.open = incoming.admissions?.open !== false;
  saveContent(incoming);
  res.json({ ok: true, content: getContent() });
});

app.get('/api/admin/contacts', (_req, res) => {
  res.json({ contacts: listContacts() });
});

app.post('/api/admin/contacts/:id/read', (req, res) => {
  markContactRead(Number(req.params.id));
  res.json({ ok: true, contacts: listContacts() });
});

app.post('/api/admin/password', (req, res) => {
  const current = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
  const next = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
  const session = readSession(req);
  if (!session) {
    res.status(401).json({ ok: false, error: 'Not authorised.' });
    return;
  }
  const admin = findAdminById(Number(res.locals.adminId));
  if (!admin) {
    res.status(400).json({ ok: false, error: 'Admin account not found.' });
    return;
  }
  if (!verifyPassword(current, admin.password_hash)) {
    res.status(400).json({ ok: false, error: 'Current password is not correct.' });
    return;
  }
  if (next.length < 10) {
    res.status(400).json({ ok: false, error: 'Use at least 10 characters for the new password.' });
    return;
  }
  updateAdminPassword(admin.email, hashPassword(next));
  res.json({ ok: true, message: 'Password updated.' });
});

/* --------------------------------- misc --------------------------------- */

app.get('/sitemap.xml', (_req, res) => {
  const base = env.siteUrl;
  const urls = [
    { loc: '/', priority: '1.0' },
    { loc: '/gallery', priority: '0.7' },
    { loc: '/admissions', priority: '0.9' },
    { loc: '/privacy', priority: '0.3' },
    { loc: '/terms', priority: '0.3' },
    ...listCourses().map((course) => ({ loc: `/courses/${course.slug}`, priority: '0.8' })),
  ];
  res.type('application/xml').send(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map((url) => `  <url><loc>${base}${url.loc}</loc><changefreq>monthly</changefreq><priority>${url.priority}</priority></url>`)
      .join('\n')}\n</urlset>`,
  );
});

app.get('/robots.txt', (_req, res) => {
  res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${env.siteUrl}/sitemap.xml\n`);
});

app.use('/api', (_req, res) => {
  res.status(404).json({ ok: false, error: 'API route not found.' });
});

app.use((error: Error, _req: Request, res: Response, _next: NextFunction) => {
  if (error instanceof multer.MulterError) {
    res.status(400).json({ ok: false, error: error.code === 'LIMIT_FILE_SIZE' ? 'That file is too large (60 MB maximum).' : error.message });
    return;
  }
  console.error(error);
  res.status(500).json({ ok: false, error: 'Something went wrong. Please try again.' });
});

/* ------------------------------ first run ------------------------------- */

export function seedAdmin(): { email: string; created: boolean } {
  if (adminCount() > 0) return { email: env.adminEmail, created: false };
  if (!env.adminEmail || !env.adminPassword) {
    console.warn('[admin] Set ADMIN_EMAIL and ADMIN_PASSWORD in .env to create the first admin account.');
    return { email: env.adminEmail, created: false };
  }
  createAdmin(env.adminEmail, hashPassword(env.adminPassword));
  console.log(`[admin] Created administrator account: ${env.adminEmail}`);
  return { email: env.adminEmail, created: true };
}
