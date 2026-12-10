export const clean = (value: unknown, max = 500): string =>
  typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max) : '';

export const cleanMultiline = (value: unknown, max = 2000): string =>
  typeof value === 'string' ? value.replace(/\r\n/g, '\n').trim().slice(0, max) : '';

export const normalisePhone = (value: unknown): string => {
  const digits = String(value ?? '').replace(/[^\d+]/g, '');
  return digits.replace(/^\+?91(?=\d{10}$)/, '');
};

export const isIndianMobile = (value: string): boolean => /^[6-9]\d{9}$/.test(normalisePhone(value));

export const isEmail = (value: string): boolean =>
  value.length <= 254 && /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(value);

export const isDate = (value: string): boolean => /^\d{4}-\d{2}-\d{2}$/.test(value);

export type FieldError = { field: string; message: string };

export function validateApplication(body: Record<string, unknown>, courses: string[]): FieldError[] {
  const errors: FieldError[] = [];
  const fullName = clean(body.fullName, 120);
  const mobile = normalisePhone(body.mobile);
  const email = clean(body.email, 254);
  const city = clean(body.city, 80);
  const state = clean(body.state, 80);
  const course = clean(body.course, 120);
  const experience = clean(body.experience, 40);

  if (fullName.length < 2) errors.push({ field: 'fullName', message: 'Enter your full name.' });
  if (!isIndianMobile(mobile)) errors.push({ field: 'mobile', message: 'Enter a valid 10-digit Indian mobile number.' });
  if (body.whatsapp && !isIndianMobile(String(body.whatsapp)))
    errors.push({ field: 'whatsapp', message: 'Enter a valid 10-digit WhatsApp number, or leave it empty.' });
  if (!isEmail(email)) errors.push({ field: 'email', message: 'Enter a valid email address.' });
  if (!city) errors.push({ field: 'city', message: 'Enter your city.' });
  if (!state) errors.push({ field: 'state', message: 'Enter your state.' });
  if (!course || !courses.includes(course)) errors.push({ field: 'course', message: 'Select a course.' });
  if (!experience) errors.push({ field: 'experience', message: 'Select your experience level.' });
  if (!clean(body.learningGoal, 1200)) errors.push({ field: 'learningGoal', message: 'Tell us what you want to learn.' });
  if (!clean(body.reason, 1500)) errors.push({ field: 'reason', message: 'Tell us why you are interested in joining.' });
  if (!['Phone', 'WhatsApp', 'Email'].includes(clean(body.preferredContact, 20)))
    errors.push({ field: 'preferredContact', message: 'Choose how you prefer to be contacted.' });
  if (body.consent !== true) errors.push({ field: 'consent', message: 'Please give consent to be contacted.' });
  return errors;
}

export function validateContact(body: Record<string, unknown>): FieldError[] {
  const errors: FieldError[] = [];
  if (clean(body.name, 120).length < 2) errors.push({ field: 'name', message: 'Enter your name.' });
  if (!isIndianMobile(String(body.phone ?? ''))) errors.push({ field: 'phone', message: 'Enter a valid 10-digit mobile number.' });
  if (body.email && !isEmail(clean(body.email, 254))) errors.push({ field: 'email', message: 'Enter a valid email address.' });
  if (!clean(body.subject, 160)) errors.push({ field: 'subject', message: 'Add a subject.' });
  if (cleanMultiline(body.message, 3000).length < 10) errors.push({ field: 'message', message: 'Write at least 10 characters.' });
  return errors;
}

export const slugify = (value: string): string =>
  value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);
