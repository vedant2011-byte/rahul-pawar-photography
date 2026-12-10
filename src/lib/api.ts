import type { Application, ContactMessage, Course, GalleryItem, SiteContent, ApplicationStatus } from '../../shared/types';

type Json = Record<string, unknown>;

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(path, {
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const data = (await response.json().catch(() => ({}))) as Json & T & { error?: string };
  if (!response.ok) {
    const error = new Error(data?.error || 'Request failed. Please try again.');
    (error as Error & { fields?: unknown }).fields = (data as Json)?.errors;
    throw error;
  }
  return data as T;
}

export const api = {
  content: () => request<{ content: SiteContent; emailConfigured: boolean }>('/api/content'),
  courses: () => request<{ courses: Course[] }>('/api/courses'),
  course: (slug: string) => request<{ course: Course; related: Course[] }>(`/api/courses/${slug}`),
  gallery: () => request<{ items: GalleryItem[] }>('/api/gallery'),
  submitApplication: (payload: Record<string, unknown>) =>
    request<{ ok: boolean; application: Application; duplicate: boolean; emailSent?: boolean[] }>('/api/admissions', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  submitContact: (payload: Record<string, unknown>) =>
    request<{ ok: boolean; message: string }>('/api/contact', { method: 'POST', body: JSON.stringify(payload) }),
};

export type AdminSession = { authenticated: boolean };

export const adminApi = {
  session: () => request<AdminSession>('/api/admin/session'),
  login: (email: string, password: string) =>
    request<{ ok: boolean }>('/api/admin/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  logout: () => request<{ ok: boolean }>('/api/admin/logout', { method: 'POST' }),

  overview: () =>
    request<{
      stats: {
        total: number;
        new: number;
        contacted: number;
        followUp: number;
        interested: number;
        confirmed: number;
        closed: number;
        byStatus: Record<string, number>;
        byCourse: { course: string; count: number }[];
        recent: Application[];
      };
      email: { configured: boolean; from: string | null };
      content: { admissionsOpen: boolean };
    }>('/api/admin/overview'),

  applications: (params: Record<string, string>) => {
    const query = new URLSearchParams(Object.entries(params).filter(([, value]) => value)).toString();
    return request<{ applications: Application[] }>(`/api/admin/applications${query ? `?${query}` : ''}`);
  },
  application: (id: number) => request<{ application: Application }>(`/api/admin/applications/${id}`),
  updateApplication: (id: number, patch: { status?: ApplicationStatus; notes?: string }) =>
    request<{ application: Application }>(`/api/admin/applications/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),
  csvUrl: (params: Record<string, string>) => {
    const query = new URLSearchParams(Object.entries(params).filter(([, value]) => value)).toString();
    return `/api/admin/applications.csv${query ? `?${query}` : ''}`;
  },

  courses: () => request<{ courses: Course[]; categories: string[] }>('/api/admin/courses'),
  saveCourse: (course: Partial<Course>) =>
    request<{ courses: Course[] }>(course.id ? `/api/admin/courses/${course.id}` : '/api/admin/courses', {
      method: course.id ? 'PUT' : 'POST',
      body: JSON.stringify(course),
    }),
  deleteCourse: (id: number) => request<{ courses: Course[] }>(`/api/admin/courses/${id}`, { method: 'DELETE' }),

  gallery: () => request<{ items: GalleryItem[] }>('/api/admin/gallery'),
  updateGallery: (id: number, patch: Partial<GalleryItem>) =>
    request<{ items: GalleryItem[] }>(`/api/admin/gallery/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
  deleteGallery: (id: number) => request<{ items: GalleryItem[] }>(`/api/admin/gallery/${id}`, { method: 'DELETE' }),
  uploadGallery: async (form: FormData) => {
    const response = await fetch('/api/admin/gallery', { method: 'POST', body: form, credentials: 'same-origin' });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'Upload failed.');
    return data as { items: GalleryItem[] };
  },
  uploadImage: async (file: File) => {
    const form = new FormData();
    form.append('file', file);
    const response = await fetch('/api/admin/upload', { method: 'POST', body: form, credentials: 'same-origin' });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'Upload failed.');
    return data as { url: string };
  },

  saveContent: (content: SiteContent) =>
    request<{ content: SiteContent }>('/api/admin/content', { method: 'PUT', body: JSON.stringify({ content }) }),

  contacts: () => request<{ contacts: ContactMessage[] }>('/api/admin/contacts'),
  markContactRead: (id: number) => request<{ contacts: ContactMessage[] }>(`/api/admin/contacts/${id}/read`, { method: 'POST' }),

  changePassword: (currentPassword: string, newPassword: string) =>
    request<{ ok: boolean }>('/api/admin/password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    }),
};
