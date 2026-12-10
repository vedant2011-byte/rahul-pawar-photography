import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import crypto from 'node:crypto';
import { env } from './env';
import { defaultContent } from '../shared/defaults';
import { courseSeeds } from '../shared/courseSeed';
import type { Course, GalleryItem, SiteContent, Application, ContactMessage } from '../shared/types';

const db = new DatabaseSync(path.join(env.dataDir, 'academy.db'));

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    admin_id INTEGER NOT NULL,
    expires_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ref TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    mobile TEXT NOT NULL,
    whatsapp TEXT NOT NULL DEFAULT '',
    email TEXT NOT NULL,
    age TEXT NOT NULL DEFAULT '',
    city TEXT NOT NULL,
    state TEXT NOT NULL,
    course TEXT NOT NULL,
    learning_category TEXT NOT NULL DEFAULT '',
    experience TEXT NOT NULL DEFAULT '',
    used_camera TEXT NOT NULL DEFAULT '',
    learning_goal TEXT NOT NULL DEFAULT '',
    reason TEXT NOT NULL DEFAULT '',
    owns_device TEXT NOT NULL DEFAULT '',
    preferred_contact TEXT NOT NULL DEFAULT '',
    questions TEXT NOT NULL DEFAULT '',
    consent INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'New',
    notes TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS contacts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL DEFAULT '',
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'New',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS courses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT UNIQUE NOT NULL,
    number TEXT NOT NULL,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    tagline TEXT NOT NULL DEFAULT '',
    description TEXT NOT NULL DEFAULT '',
    overview TEXT NOT NULL DEFAULT '',
    covers TEXT NOT NULL DEFAULT '[]',
    skills TEXT NOT NULL DEFAULT '[]',
    audience TEXT NOT NULL DEFAULT '[]',
    practical TEXT NOT NULL DEFAULT '',
    image TEXT NOT NULL DEFAULT '',
    media TEXT NOT NULL DEFAULT '',
    published INTEGER NOT NULL DEFAULT 1,
    sort_order INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS gallery (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL DEFAULT 'image',
    src TEXT NOT NULL,
    poster TEXT NOT NULL DEFAULT '',
    caption TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL DEFAULT 'Academy Film',
    published INTEGER NOT NULL DEFAULT 1,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS content (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
`);

export const now = () => new Date().toISOString();

/* ------------------------------- content -------------------------------- */

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function deepMerge<T>(base: T, patch: unknown): T {
  if (!isPlainObject(patch) || !isPlainObject(base)) return (patch === undefined ? base : (patch as T));
  const out: Record<string, unknown> = { ...base };
  for (const key of Object.keys(patch)) {
    const baseValue = (base as Record<string, unknown>)[key];
    const patchValue = patch[key];
    if (isPlainObject(baseValue) && isPlainObject(patchValue)) out[key] = deepMerge(baseValue, patchValue);
    else if (patchValue !== undefined) out[key] = patchValue;
  }
  return out as T;
}

export function getContent(): SiteContent {
  const row = db.prepare('SELECT value FROM content WHERE key = ?').get('site') as { value: string } | undefined;
  if (!row) return defaultContent;
  try {
    return deepMerge(defaultContent, JSON.parse(row.value));
  } catch {
    return defaultContent;
  }
}

export function saveContent(next: SiteContent) {
  db.prepare('INSERT INTO content (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at')
    .run('site', JSON.stringify(next), now());
}

/* -------------------------------- courses -------------------------------- */

type CourseRow = Record<string, unknown>;

function parseList(value: unknown): string[] {
  if (typeof value !== 'string') return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function mapCourse(row: CourseRow): Course {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    number: String(row.number),
    title: String(row.title),
    category: String(row.category),
    tagline: String(row.tagline),
    description: String(row.description),
    overview: String(row.overview),
    covers: parseList(row.covers),
    skills: parseList(row.skills),
    audience: parseList(row.audience),
    practical: String(row.practical),
    image: String(row.image),
    media: String(row.media),
    published: Number(row.published) === 1,
    sortOrder: Number(row.sort_order),
  };
}

export function listCourses(includeUnpublished = false): Course[] {
  const rows = db
    .prepare(`SELECT * FROM courses ${includeUnpublished ? '' : 'WHERE published = 1'} ORDER BY sort_order ASC, id ASC`)
    .all() as CourseRow[];
  return rows.map(mapCourse);
}

export function getCourseBySlug(slug: string): Course | undefined {
  const row = db.prepare('SELECT * FROM courses WHERE slug = ?').get(slug) as CourseRow | undefined;
  return row ? mapCourse(row) : undefined;
}

export function upsertCourse(input: Partial<Course> & { slug: string; title: string }) {
  const existing = input.id
    ? (db.prepare('SELECT * FROM courses WHERE id = ?').get(input.id) as CourseRow | undefined)
    : undefined;
  const list = (value: unknown, fallback: unknown) =>
    JSON.stringify(Array.isArray(value) ? value : Array.isArray(fallback) ? fallback : []);

  if (existing) {
    db.prepare(`UPDATE courses SET slug=?, number=?, title=?, category=?, tagline=?, description=?, overview=?, covers=?, skills=?, audience=?, practical=?, image=?, media=?, published=?, sort_order=? WHERE id=?`)
      .run(
        input.slug,
        String(input.number ?? existing.number),
        input.title,
        String(input.category ?? existing.category),
        String(input.tagline ?? existing.tagline),
        String(input.description ?? existing.description),
        String(input.overview ?? existing.overview),
        list(input.covers, parseList(existing.covers)),
        list(input.skills, parseList(existing.skills)),
        list(input.audience, parseList(existing.audience)),
        String(input.practical ?? existing.practical),
        String(input.image ?? existing.image),
        String(input.media ?? existing.media),
        (input.published ?? Number(existing.published) === 1) ? 1 : 0,
        input.sortOrder ?? Number(existing.sort_order),
        Number(input.id),
      );
  } else {
    const max = db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS max FROM courses').get() as { max: number };
    db.prepare(`INSERT INTO courses (slug, number, title, category, tagline, description, overview, covers, skills, audience, practical, image, media, published, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .run(
        input.slug,
        input.number ?? String(max.max + 1).padStart(2, '0'),
        input.title,
        input.category ?? 'Photography',
        input.tagline ?? '',
        input.description ?? '',
        input.overview ?? '',
        JSON.stringify(input.covers ?? []),
        JSON.stringify(input.skills ?? []),
        JSON.stringify(input.audience ?? []),
        input.practical ?? '',
        input.image ?? '',
        input.media ?? '',
        input.published === false ? 0 : 1,
        input.sortOrder ?? max.max + 1,
      );
  }
}

export function deleteCourse(id: number) {
  db.prepare('DELETE FROM courses WHERE id = ?').run(id);
}

/* -------------------------------- gallery -------------------------------- */

function mapGallery(row: CourseRow): GalleryItem {
  return {
    id: Number(row.id),
    type: String(row.type) === 'video' ? 'video' : 'image',
    src: String(row.src),
    poster: String(row.poster || ''),
    caption: String(row.caption || ''),
    category: String(row.category || 'Academy Film'),
    published: Number(row.published) === 1,
    sortOrder: Number(row.sort_order),
    createdAt: String(row.created_at),
  };
}

export function listGallery(includeUnpublished = false): GalleryItem[] {
  const rows = db
    .prepare(`SELECT * FROM gallery ${includeUnpublished ? '' : 'WHERE published = 1'} ORDER BY sort_order ASC, id ASC`)
    .all() as CourseRow[];
  return rows.map(mapGallery);
}

export function addGalleryItem(item: {
  type: 'image' | 'video';
  src: string;
  poster?: string;
  caption?: string;
  category?: string;
  published?: boolean;
}) {
  const max = db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS max FROM gallery').get() as { max: number };
  const result = db
    .prepare('INSERT INTO gallery (type, src, poster, caption, category, published, sort_order, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .run(
      item.type,
      item.src,
      item.poster ?? '',
      item.caption ?? '',
      item.category ?? 'Academy Film',
      item.published === false ? 0 : 1,
      max.max + 1,
      now(),
    );
  return result.lastInsertRowid;
}

export function updateGalleryItem(id: number, patch: Partial<GalleryItem>) {
  const row = db.prepare('SELECT * FROM gallery WHERE id = ?').get(id) as CourseRow | undefined;
  if (!row) return;
  const current = mapGallery(row);
  db.prepare('UPDATE gallery SET caption=?, category=?, published=?, sort_order=?, poster=? WHERE id=?').run(
    patch.caption ?? current.caption,
    patch.category ?? current.category,
    (patch.published ?? current.published) ? 1 : 0,
    patch.sortOrder ?? current.sortOrder,
    patch.poster ?? current.poster,
    id,
  );
}

export function deleteGalleryItem(id: number) {
  db.prepare('DELETE FROM gallery WHERE id = ?').run(id);
}

/* ------------------------------ applications ------------------------------ */

function mapApplication(row: CourseRow): Application {
  return {
    id: Number(row.id),
    ref: String(row.ref),
    fullName: String(row.full_name),
    mobile: String(row.mobile),
    whatsapp: String(row.whatsapp || ''),
    email: String(row.email || ''),
    age: String(row.age || ''),
    city: String(row.city),
    state: String(row.state),
    course: String(row.course),
    learningCategory: String(row.learning_category || ''),
    experience: String(row.experience || ''),
    usedCamera: String(row.used_camera || ''),
    learningGoal: String(row.learning_goal || ''),
    reason: String(row.reason || ''),
    ownsDevice: String(row.owns_device || ''),
    preferredContact: String(row.preferred_contact || ''),
    questions: String(row.questions || ''),
    consent: Number(row.consent) === 1,
    status: String(row.status) as Application['status'],
    notes: String(row.notes || ''),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export type NewApplication = {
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
};

export function findRecentDuplicate(mobile: string, course: string): Application | undefined {
  const row = db
    .prepare(`SELECT * FROM applications WHERE mobile = ? AND course = ? AND created_at > ? ORDER BY id DESC LIMIT 1`)
    .get(mobile, course, new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()) as CourseRow | undefined;
  return row ? mapApplication(row) : undefined;
}

export function createApplication(input: NewApplication): Application {
  const stamp = now();
  const ref = `RP-${new Date().getFullYear()}-${crypto.randomInt(1000, 9999)}`;
  const result = db
    .prepare(`INSERT INTO applications (ref, full_name, mobile, whatsapp, email, age, city, state, course, learning_category, experience, used_camera, learning_goal, reason, owns_device, preferred_contact, questions, consent, status, notes, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New', '', ?, ?)`)
    .run(
      ref,
      input.fullName,
      input.mobile,
      input.whatsapp,
      input.email,
      input.age,
      input.city,
      input.state,
      input.course,
      input.learningCategory,
      input.experience,
      input.usedCamera,
      input.learningGoal,
      input.reason,
      input.ownsDevice,
      input.preferredContact,
      input.questions,
      input.consent ? 1 : 0,
      stamp,
      stamp,
    );
  return getApplication(Number(result.lastInsertRowid))!;
}

export function getApplication(id: number): Application | undefined {
  const row = db.prepare('SELECT * FROM applications WHERE id = ?').get(id) as CourseRow | undefined;
  return row ? mapApplication(row) : undefined;
}

export type ApplicationFilters = {
  q?: string;
  course?: string;
  status?: string;
  from?: string;
  to?: string;
};

export function listApplications(filters: ApplicationFilters = {}): Application[] {
  const clauses: string[] = [];
  const params: (string | number)[] = [];
  if (filters.q) {
    clauses.push('(full_name LIKE ? OR mobile LIKE ? OR email LIKE ? OR ref LIKE ?)');
    const like = `%${filters.q}%`;
    params.push(like, like, like, like);
  }
  if (filters.course) {
    clauses.push('course = ?');
    params.push(filters.course);
  }
  if (filters.status) {
    clauses.push('status = ?');
    params.push(filters.status);
  }
  if (filters.from) {
    clauses.push('created_at >= ?');
    params.push(`${filters.from}T00:00:00.000Z`);
  }
  if (filters.to) {
    clauses.push('created_at <= ?');
    params.push(`${filters.to}T23:59:59.999Z`);
  }
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const rows = db.prepare(`SELECT * FROM applications ${where} ORDER BY id DESC`).all(...params) as CourseRow[];
  return rows.map(mapApplication);
}

export function updateApplication(id: number, patch: { status?: string; notes?: string }) {
  const current = getApplication(id);
  if (!current) return undefined;
  db.prepare('UPDATE applications SET status = ?, notes = ?, updated_at = ? WHERE id = ?').run(
    patch.status ?? current.status,
    patch.notes ?? current.notes,
    now(),
    id,
  );
  return getApplication(id);
}

export function applicationStats() {
  const rows = db.prepare('SELECT status, COUNT(*) AS count FROM applications GROUP BY status').all() as {
    status: string;
    count: number;
  }[];
  const total = rows.reduce((sum, row) => sum + Number(row.count), 0);
  const byStatus: Record<string, number> = {};
  for (const row of rows) byStatus[row.status] = Number(row.count);
  const courseRows = db
    .prepare('SELECT course, COUNT(*) AS count FROM applications GROUP BY course ORDER BY count DESC')
    .all() as { course: string; count: number }[];
  return {
    total,
    new: byStatus['New'] ?? 0,
    contacted: byStatus['Contacted'] ?? 0,
    followUp: byStatus['Follow-up'] ?? 0,
    interested: byStatus['Interested'] ?? 0,
    confirmed: byStatus['Admission Confirmed'] ?? 0,
    closed: byStatus['Closed'] ?? 0,
    byStatus,
    byCourse: courseRows.map((row) => ({ course: row.course, count: Number(row.count) })),
    recent: listApplications().slice(0, 6),
  };
}

/* ------------------------------- contacts -------------------------------- */

export function createContact(input: { name: string; phone: string; email: string; subject: string; message: string }) {
  db.prepare('INSERT INTO contacts (name, phone, email, subject, message, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)').run(
    input.name,
    input.phone,
    input.email,
    input.subject,
    input.message,
    'New',
    now(),
  );
}

export function listContacts(): ContactMessage[] {
  const rows = db.prepare('SELECT * FROM contacts ORDER BY id DESC').all() as CourseRow[];
  return rows.map((row) => ({
    id: Number(row.id),
    name: String(row.name),
    phone: String(row.phone),
    email: String(row.email || ''),
    subject: String(row.subject),
    message: String(row.message),
    status: String(row.status),
    createdAt: String(row.created_at),
  }));
}

export function markContactRead(id: number) {
  db.prepare("UPDATE contacts SET status = 'Read' WHERE id = ?").run(id);
}

/* --------------------------------- admin --------------------------------- */

export function adminCount() {
  const row = db.prepare('SELECT COUNT(*) AS count FROM admins').get() as { count: number };
  return Number(row.count);
}

export function findAdminByEmail(email: string) {
  return db.prepare('SELECT * FROM admins WHERE email = ?').get(email.toLowerCase().trim()) as
    | { id: number; email: string; password_hash: string }
    | undefined;
}

export function findAdminById(id: number) {
  return db.prepare('SELECT * FROM admins WHERE id = ?').get(id) as
    | { id: number; email: string; password_hash: string }
    | undefined;
}

export function createAdmin(email: string, passwordHash: string) {
  db.prepare('INSERT INTO admins (email, password_hash, created_at) VALUES (?, ?, ?)').run(
    email.toLowerCase().trim(),
    passwordHash,
    now(),
  );
}

export function updateAdminPassword(email: string, passwordHash: string) {
  db.prepare('UPDATE admins SET password_hash = ? WHERE email = ?').run(passwordHash, email.toLowerCase().trim());
}

export function saveSession(token: string, adminId: number, expiresAt: number) {
  db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(Date.now());
  db.prepare('INSERT INTO sessions (token, admin_id, expires_at) VALUES (?, ?, ?)').run(token, adminId, expiresAt);
}

export function getSession(token: string) {
  return db.prepare('SELECT * FROM sessions WHERE token = ? AND expires_at > ?').get(token, Date.now()) as
    | { token: string; admin_id: number; expires_at: number }
    | undefined;
}

export function deleteSession(token: string) {
  db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
}

/* -------------------------------- seeding -------------------------------- */

function seedCourses() {
  const count = db.prepare('SELECT COUNT(*) AS count FROM courses').get() as { count: number };
  if (Number(count.count) > 0) return;
  const insert = db.prepare(`INSERT INTO courses (slug, number, title, category, tagline, description, overview, covers, skills, audience, practical, image, media, published, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '', 1, ?)`);
  courseSeeds.forEach((course, index) => {
    insert.run(
      course.slug,
      course.number,
      course.title,
      course.category,
      course.tagline,
      course.description,
      course.overview,
      JSON.stringify(course.covers),
      JSON.stringify(course.skills),
      JSON.stringify(course.audience),
      course.practical,
      course.image,
      index + 1,
    );
  });
}

function seedGallery() {
  const count = db.prepare('SELECT COUNT(*) AS count FROM gallery').get() as { count: number };
  if (Number(count.count) > 0) return;
  const items = [
    { src: '/assets/images/academy-04.jpg', caption: 'Field session with students, Chinchwad', category: 'Academy Film' },
    { src: '/assets/images/academy-01.jpg', caption: 'Editing studio, academy lab', category: 'Academy Film' },
    { src: '/assets/images/academy-08.jpg', caption: 'Classroom review session', category: 'Academy Film' },
    { src: '/assets/images/academy-03.jpg', caption: 'Reference study at the academy', category: 'Academy Film' },
    { src: '/assets/images/academy-07.jpg', caption: 'Post-production practice', category: 'Academy Film' },
    { src: '/assets/images/academy-wide-01.jpg', caption: 'Outdoor practical, monsoon session', category: 'Academy Film' },
    { src: '/assets/images/academy-02.jpg', caption: 'Computer lab, Chinchwad studio', category: 'Academy Film' },
    { src: '/assets/images/academy-wide-02.jpg', caption: 'Academy studio, Chinchwad', category: 'Academy Film' },
  ];
  const insert = db.prepare('INSERT INTO gallery (type, src, poster, caption, category, published, sort_order, created_at) VALUES (?, ?, ?, ?, ?, 1, ?, ?)');
  items.forEach((item, index) => insert.run('image', item.src, '', item.caption, item.category, index + 1, now()));
}

export function ensureSeed() {
  seedCourses();
  seedGallery();
  const contentRow = db.prepare('SELECT COUNT(*) AS count FROM content').get() as { count: number };
  if (Number(contentRow.count) === 0) saveContent(defaultContent);
}

export default db;
