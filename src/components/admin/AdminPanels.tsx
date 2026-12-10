import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { adminApi, api } from '../../lib/api';
import { COURSE_CATEGORIES, GALLERY_CATEGORIES } from '../../../shared/types';
import type { Course, GalleryItem, SiteContent, ContactMessage } from '../../../shared/types';
import { formatDateTime } from '../../lib/format';
import { useSite } from '../../context/SiteContext';

/* -------------------------------- courses -------------------------------- */

type CourseDraft = Partial<Course> & { coversText?: string; skillsText?: string; audienceText?: string };

const toDraft = (course: Course): CourseDraft => ({
  ...course,
  coversText: course.covers.join('\n'),
  skillsText: course.skills.join('\n'),
  audienceText: course.audience.join('\n'),
});

export function CoursesPanel() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [draft, setDraft] = useState<CourseDraft | null>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const { refresh } = useSite();

  const load = () =>
    adminApi
      .courses()
      .then((result) => setCourses(result.courses))
      .catch((loadError) => setError(loadError instanceof Error ? loadError.message : 'Could not load courses.'));

  useEffect(() => {
    void load();
  }, []);

  const patch = (fields: Partial<CourseDraft>) => setDraft((current) => ({ ...(current || {}), ...fields }));

  const save = async () => {
    if (!draft?.title) {
      setError('A course needs a title.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const payload: Partial<Course> & { slug: string; title: string } = {
        id: draft.id,
        slug: draft.slug || draft.title,
        number: draft.number,
        title: draft.title,
        category: draft.category || 'Photography',
        tagline: draft.tagline,
        description: draft.description,
        overview: draft.overview,
        covers: splitLines(draft.coversText),
        skills: splitLines(draft.skillsText),
        audience: splitLines(draft.audienceText),
        practical: draft.practical,
        image: draft.image,
        media: draft.media,
        published: draft.published !== false,
        sortOrder: Number(draft.sortOrder) || 0,
      };
      const result = await adminApi.saveCourse(payload);
      setCourses(result.courses);
      setDraft(null);
      await refresh();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save the course.');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (course: Course) => {
    if (!window.confirm(`Delete “${course.title}”? This cannot be undone.`)) return;
    try {
      const result = await adminApi.deleteCourse(course.id);
      setCourses(result.courses);
      await refresh();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Could not delete the course.');
    }
  };

  const move = async (course: Course, direction: -1 | 1) => {
    const sorted = [...courses].sort((a, b) => a.sortOrder - b.sortOrder);
    const index = sorted.findIndex((item) => item.id === course.id);
    const swap = sorted[index + direction];
    if (!swap) return;
    try {
      await adminApi.saveCourse({ ...course, sortOrder: swap.sortOrder });
      await adminApi.saveCourse({ ...swap, sortOrder: course.sortOrder });
      await load();
      await refresh();
    } catch (moveError) {
      setError(moveError instanceof Error ? moveError.message : 'Could not reorder courses.');
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page__head">
        <div>
          <p className="eyebrow">COURSES</p>
          <h1 className="display display--sm">COURSE MANAGEMENT</h1>
        </div>
        <button type="button" className="btn btn--accent btn--sm" onClick={() => setDraft({ published: true })}>
          ADD COURSE
        </button>
      </div>
      {error && <p className="admin-error">{error}</p>}

      <div className="admin-columns admin-columns--courses">
        <section className="admin-card admin-card--flush">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Course</th>
                  <th>Category</th>
                  <th>Published</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {courses.map((course) => (
                  <tr key={course.id}>
                    <td className="mono">{course.number}</td>
                    <td>
                      <div className="admin-course-cell">
                        <img src={course.image} alt="" />
                        <div>
                          <strong>{course.title}</strong>
                          <span className="admin-muted">/courses/{course.slug}</span>
                        </div>
                      </div>
                    </td>
                    <td>{course.category}</td>
                    <td>{course.published ? 'Yes' : 'No'}</td>
                    <td className="admin-row-actions">
                      <button type="button" onClick={() => setDraft(toDraft(course))}>
                        Edit
                      </button>
                      <button type="button" onClick={() => void move(course, -1)} aria-label={`Move ${course.title} up`}>
                        ↑
                      </button>
                      <button type="button" onClick={() => void move(course, 1)} aria-label={`Move ${course.title} down`}>
                        ↓
                      </button>
                      <button type="button" className="is-danger" onClick={() => void remove(course)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {draft && (
          <aside className="admin-detail admin-detail--form">
            <div className="admin-detail__head">
              <h2>{draft.id ? 'Edit course' : 'New course'}</h2>
              <button type="button" onClick={() => setDraft(null)}>
                Close
              </button>
            </div>

            <label className="field">
              <span>Title</span>
              <input value={draft.title || ''} onChange={(event) => patch({ title: event.target.value })} />
            </label>
            <div className="form-grid">
              <label className="field">
                <span>URL slug</span>
                <input value={draft.slug || ''} onChange={(event) => patch({ slug: event.target.value })} placeholder="photography-masterclass" />
              </label>
              <label className="field">
                <span>Number</span>
                <input value={draft.number || ''} onChange={(event) => patch({ number: event.target.value })} placeholder="01" />
              </label>
              <label className="field">
                <span>Category</span>
                <select value={draft.category || 'Photography'} onChange={(event) => patch({ category: event.target.value })}>
                  {COURSE_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Sort order</span>
                <input
                  type="number"
                  value={draft.sortOrder ?? 0}
                  onChange={(event) => patch({ sortOrder: Number(event.target.value) })}
                />
              </label>
            </div>
            <label className="field">
              <span>Tagline</span>
              <input value={draft.tagline || ''} onChange={(event) => patch({ tagline: event.target.value })} />
            </label>
            <label className="field">
              <span>Short description</span>
              <textarea rows={2} value={draft.description || ''} onChange={(event) => patch({ description: event.target.value })} />
            </label>
            <label className="field">
              <span>Overview</span>
              <textarea rows={3} value={draft.overview || ''} onChange={(event) => patch({ overview: event.target.value })} />
            </label>
            <label className="field">
              <span>What the course covers (one per line)</span>
              <textarea rows={5} value={draft.coversText || ''} onChange={(event) => patch({ coversText: event.target.value })} />
            </label>
            <label className="field">
              <span>Skills (one per line)</span>
              <textarea rows={4} value={draft.skillsText || ''} onChange={(event) => patch({ skillsText: event.target.value })} />
            </label>
            <label className="field">
              <span>Who it is for (one per line)</span>
              <textarea rows={3} value={draft.audienceText || ''} onChange={(event) => patch({ audienceText: event.target.value })} />
            </label>
            <label className="field">
              <span>Practical learning note</span>
              <textarea rows={3} value={draft.practical || ''} onChange={(event) => patch({ practical: event.target.value })} />
            </label>
            <ImageField
              label="Course image"
              value={draft.image || ''}
              onChange={(value) => patch({ image: value })}
            />
            <label className="admin-check">
              <input
                type="checkbox"
                checked={draft.published !== false}
                onChange={(event) => patch({ published: event.target.checked })}
              />
              Publish this course on the website
            </label>
            <button type="button" className="btn btn--accent btn--block" onClick={() => void save()} disabled={saving}>
              {saving ? 'SAVING…' : 'SAVE COURSE'}
            </button>
          </aside>
        )}
      </div>
    </div>
  );
}

function splitLines(value?: string) {
  return (value || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

function ImageField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  const [busy, setBusy] = useState(false);
  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const result = await adminApi.uploadImage(file);
      onChange(result.url);
    } catch {
      /* the field stays editable for a manual path */
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="field">
      <span>{label}</span>
      <div className="image-field">
        {value && <img src={value} alt="" />}
        <div>
          <input value={value} onChange={(event) => onChange(event.target.value)} placeholder="/assets/images/photo.jpg" />
          <label className="upload-button">
            {busy ? 'UPLOADING…' : 'UPLOAD IMAGE'}
            <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={upload} />
          </label>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------- gallery -------------------------------- */

export function GalleryPanel() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [editing, setEditing] = useState<GalleryItem | null>(null);
  const [caption, setCaption] = useState('');
  const [category, setCategory] = useState<string>(GALLERY_CATEGORIES[0]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const { refresh } = useSite();

  const load = () =>
    adminApi
      .gallery()
      .then((result) => setItems(result.items))
      .catch((loadError) => setError(loadError instanceof Error ? loadError.message : 'Could not load gallery.'));

  useEffect(() => {
    void load();
  }, []);

  const upload = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (!(data.get('file') as File)?.size) {
      setError('Choose an image or a video first.');
      return;
    }
    setUploading(true);
    setError('');
    try {
      await adminApi.uploadGallery(data);
      form.reset();
      setCaption('');
      await load();
      await refresh();
      setMessage('Uploaded and published.');
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const toggle = async (item: GalleryItem) => {
    const result = await adminApi.updateGallery(item.id, { published: !item.published });
    setItems(result.items);
    await refresh();
  };

  const move = async (item: GalleryItem, direction: -1 | 1) => {
    const sorted = [...items].sort((a, b) => a.sortOrder - b.sortOrder);
    const index = sorted.findIndex((entry) => entry.id === item.id);
    const swap = sorted[index + direction];
    if (!swap) return;
    await adminApi.updateGallery(item.id, { sortOrder: swap.sortOrder });
    await adminApi.updateGallery(swap.id, { sortOrder: item.sortOrder });
    await load();
    await refresh();
  };

  const remove = async (item: GalleryItem) => {
    if (!window.confirm('Remove this item from the gallery?')) return;
    const result = await adminApi.deleteGallery(item.id);
    setItems(result.items);
    await refresh();
  };

  const saveEdit = async () => {
    if (!editing) return;
    const result = await adminApi.updateGallery(editing.id, { caption, category });
    setItems(result.items);
    setEditing(null);
    await refresh();
  };

  return (
    <div className="admin-page">
      <div className="admin-page__head">
        <div>
          <p className="eyebrow">GALLERY</p>
          <h1 className="display display--sm">STUDENT WORK &amp; GALLERY</h1>
        </div>
      </div>
      {error && <p className="admin-error">{error}</p>}
      {message && <p className="admin-saved">{message}</p>}

      <form className="admin-card upload-form" onSubmit={upload}>
        <h2>Add a gallery item</h2>
        <div className="form-grid">
          <label className="field">
            <span>Image or video file</span>
            <input type="file" name="file" accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm,video/quicktime" required />
          </label>
          <label className="field">
            <span>Video poster (optional)</span>
            <input type="file" name="poster" accept="image/jpeg,image/png,image/webp" />
          </label>
          <label className="field">
            <span>Caption</span>
            <input name="caption" value={caption} onChange={(event) => setCaption(event.target.value)} placeholder="Portrait session, Chinchwad" />
          </label>
          <label className="field">
            <span>Category</span>
            <select name="category" value={category} onChange={(event) => setCategory(event.target.value)}>
              {GALLERY_CATEGORIES.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <button type="submit" className="btn btn--accent btn--sm" disabled={uploading}>
          {uploading ? 'UPLOADING…' : 'UPLOAD AND PUBLISH'}
        </button>
        <p className="admin-muted">JPG, PNG, WebP or AVIF images. MP4, WebM or MOV videos. 60 MB maximum per file.</p>
      </form>

      <div className="admin-gallery">
        {items.map((item) => (
          <article className="admin-gallery__item" key={item.id}>
            <div className="admin-gallery__thumb">
              {item.type === 'video' ? (
                <video src={item.src} poster={item.poster || undefined} muted />
              ) : (
                <img src={item.src} alt="" />
              )}
              <span className={`admin-badge ${item.published ? 'is-open' : 'is-closed'}`}>
                {item.published ? 'Published' : 'Hidden'}
              </span>
            </div>
            <div className="admin-gallery__body">
              {editing?.id === item.id ? (
                <>
                  <input value={caption} onChange={(event) => setCaption(event.target.value)} />
                  <select value={category} onChange={(event) => setCategory(event.target.value)}>
                    {GALLERY_CATEGORIES.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                  <div className="admin-row-actions">
                    <button type="button" onClick={() => void saveEdit()}>
                      Save
                    </button>
                    <button type="button" onClick={() => setEditing(null)}>
                      Cancel
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <strong>{item.caption || 'No caption'}</strong>
                  <span className="admin-muted">
                    {item.category} · {item.type} · order {item.sortOrder}
                  </span>
                  <div className="admin-row-actions">
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(item);
                        setCaption(item.caption);
                        setCategory(item.category);
                      }}
                    >
                      Edit
                    </button>
                    <button type="button" onClick={() => void toggle(item)}>
                      {item.published ? 'Hide' : 'Publish'}
                    </button>
                    <button type="button" onClick={() => void move(item, -1)} aria-label="Move up">
                      ↑
                    </button>
                    <button type="button" onClick={() => void move(item, 1)} aria-label="Move down">
                      ↓
                    </button>
                    <button type="button" className="is-danger" onClick={() => void remove(item)}>
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------- content -------------------------------- */

export function ContentPanel() {
  const { refresh } = useSite();
  const [content, setContent] = useState<SiteContent | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .content()
      .then((result) => setContent(result.content))
      .catch((loadError) => setError(loadError instanceof Error ? loadError.message : 'Could not load content.'));
  }, []);

  if (!content) return <p className="admin-muted">Loading website content…</p>;

  const update = (patch: Partial<SiteContent>) => setContent((current) => ({ ...(current as SiteContent), ...patch }));

  const save = async () => {
    setSaving(true);
    setError('');
    try {
      await adminApi.saveContent(content);
      await refresh();
      setMessage('Website content saved.');
      window.setTimeout(() => setMessage(''), 4000);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save content.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page__head">
        <div>
          <p className="eyebrow">WEBSITE CONTENT</p>
          <h1 className="display display--sm">CONTENT MANAGEMENT</h1>
        </div>
        <button type="button" className="btn btn--accent btn--sm" onClick={() => void save()} disabled={saving}>
          {saving ? 'SAVING…' : 'SAVE ALL CHANGES'}
        </button>
      </div>
      {error && <p className="admin-error">{error}</p>}
      {message && <p className="admin-saved">{message}</p>}

      <details className="admin-section" open>
        <summary>Admissions availability</summary>
        <label className="admin-check">
          <input
            type="checkbox"
            checked={content.admissions.open}
            onChange={(event) => update({ admissions: { ...content.admissions, open: event.target.checked } })}
          />
          Accept new admission enquiries
        </label>
        <label className="field">
          <span>Note shown when enquiries are open</span>
          <textarea
            rows={2}
            value={content.admissions.availabilityNote}
            onChange={(event) => update({ admissions: { ...content.admissions, availabilityNote: event.target.value } })}
          />
        </label>
        <label className="field">
          <span>Message shown when enquiries are closed</span>
          <textarea
            rows={2}
            value={content.admissions.closedMessage}
            onChange={(event) => update({ admissions: { ...content.admissions, closedMessage: event.target.value } })}
          />
        </label>
      </details>

      <details className="admin-section">
        <summary>Homepage hero</summary>
        <label className="field">
          <span>Brand label</span>
          <input value={content.hero.label} onChange={(event) => update({ hero: { ...content.hero, label: event.target.value } })} />
        </label>
        <label className="field">
          <span>Headline (use a new line to break the headline)</span>
          <textarea
            rows={3}
            value={content.hero.headline}
            onChange={(event) => update({ hero: { ...content.hero, headline: event.target.value } })}
          />
        </label>
        <label className="field">
          <span>Supporting line</span>
          <textarea
            rows={2}
            value={content.hero.subheadline}
            onChange={(event) => update({ hero: { ...content.hero, subheadline: event.target.value } })}
          />
        </label>
        <div className="form-grid">
          <label className="field">
            <span>Primary button</span>
            <input value={content.hero.primaryCta} onChange={(event) => update({ hero: { ...content.hero, primaryCta: event.target.value } })} />
          </label>
          <label className="field">
            <span>Secondary button</span>
            <input value={content.hero.secondaryCta} onChange={(event) => update({ hero: { ...content.hero, secondaryCta: event.target.value } })} />
          </label>
          <label className="field">
            <span>Location label</span>
            <input value={content.hero.location} onChange={(event) => update({ hero: { ...content.hero, location: event.target.value } })} />
          </label>
          <label className="field">
            <span>Loading text</span>
            <input value={content.opening.loadingText} onChange={(event) => update({ opening: { ...content.opening, loadingText: event.target.value } })} />
          </label>
        </div>
      </details>

      <details className="admin-section">
        <summary>About the academy</summary>
        <label className="field">
          <span>Eyebrow</span>
          <input value={content.about.eyebrow} onChange={(event) => update({ about: { ...content.about, eyebrow: event.target.value } })} />
        </label>
        <label className="field">
          <span>Headline</span>
          <textarea rows={2} value={content.about.headline} onChange={(event) => update({ about: { ...content.about, headline: event.target.value } })} />
        </label>
        <label className="field">
          <span>Paragraphs (separate with a blank line)</span>
          <textarea
            rows={7}
            value={content.about.paragraphs.join('\n\n')}
            onChange={(event) => update({ about: { ...content.about, paragraphs: event.target.value.split(/\n\s*\n/).filter(Boolean) } })}
          />
        </label>
        <label className="field">
          <span>Quote</span>
          <input value={content.about.quote} onChange={(event) => update({ about: { ...content.about, quote: event.target.value } })} />
        </label>
        <div className="form-grid">
          <label className="field">
            <span>Instructor name</span>
            <input
              value={content.about.instructor.name}
              onChange={(event) => update({ about: { ...content.about, instructor: { ...content.about.instructor, name: event.target.value } } })}
            />
          </label>
          <label className="field">
            <span>Instructor role</span>
            <input
              value={content.about.instructor.role}
              onChange={(event) => update({ about: { ...content.about, instructor: { ...content.about.instructor, role: event.target.value } } })}
            />
          </label>
        </div>
        <label className="field">
          <span>Instructor profile</span>
          <textarea
            rows={3}
            value={content.about.instructor.bio}
            onChange={(event) => update({ about: { ...content.about, instructor: { ...content.about.instructor, bio: event.target.value } } })}
          />
        </label>
        <ImageField
          label="Instructor photograph"
          value={content.about.instructor.image}
          onChange={(value) => update({ about: { ...content.about, instructor: { ...content.about.instructor, image: value } } })}
        />
        <label className="field">
          <span>Profile note</span>
          <input
            value={content.about.instructor.note}
            onChange={(event) => update({ about: { ...content.about, instructor: { ...content.about.instructor, note: event.target.value } } })}
          />
        </label>
      </details>

      <details className="admin-section">
        <summary>Why the academy</summary>
        <label className="field">
          <span>Heading</span>
          <input value={content.why.heading} onChange={(event) => update({ why: { ...content.why, heading: event.target.value } })} />
        </label>
        <label className="field">
          <span>Intro</span>
          <textarea rows={2} value={content.why.intro} onChange={(event) => update({ why: { ...content.why, intro: event.target.value } })} />
        </label>
        <ListEditor
          items={content.why.items}
          onChange={(items) => update({ why: { ...content.why, items } })}
          fields={['title', 'text']}
          labels={['Title', 'Text']}
        />
      </details>

      <details className="admin-section">
        <summary>Learning experience</summary>
        <label className="field">
          <span>Heading</span>
          <input value={content.experience.heading} onChange={(event) => update({ experience: { ...content.experience, heading: event.target.value } })} />
        </label>
        <label className="field">
          <span>Intro</span>
          <textarea
            rows={2}
            value={content.experience.intro}
            onChange={(event) => update({ experience: { ...content.experience, intro: event.target.value } })}
          />
        </label>
        <ListEditor
          items={content.experience.items}
          onChange={(items) => update({ experience: { ...content.experience, items } })}
          fields={['title', 'text', 'image']}
          labels={['Title', 'Text', 'Image path']}
        />
      </details>

      <details className="admin-section">
        <summary>Contact and social links</summary>
        <div className="form-grid">
          <label className="field">
            <span>Phone (link format, e.g. +918668358291)</span>
            <input value={content.contact.phone} onChange={(event) => update({ contact: { ...content.contact, phone: event.target.value } })} />
          </label>
          <label className="field">
            <span>Phone (display)</span>
            <input
              value={content.contact.phoneDisplay}
              onChange={(event) => update({ contact: { ...content.contact, phoneDisplay: event.target.value } })}
            />
          </label>
          <label className="field">
            <span>Email</span>
            <input value={content.contact.email} onChange={(event) => update({ contact: { ...content.contact, email: event.target.value } })} />
          </label>
          <label className="field">
            <span>Opening hours (only publish confirmed hours)</span>
            <input value={content.contact.hours} onChange={(event) => update({ contact: { ...content.contact, hours: event.target.value } })} />
          </label>
        </div>
        <label className="field">
          <span>Address</span>
          <textarea
            rows={2}
            value={content.contact.address}
            onChange={(event) => update({ contact: { ...content.contact, address: event.target.value } })}
          />
        </label>
        <label className="field">
          <span>Google Maps search text</span>
          <input value={content.contact.mapsQuery} onChange={(event) => update({ contact: { ...content.contact, mapsQuery: event.target.value } })} />
        </label>
        <div className="form-grid">
          <label className="field">
            <span>Instagram URL</span>
            <input value={content.social.instagram} onChange={(event) => update({ social: { ...content.social, instagram: event.target.value } })} />
          </label>
          <label className="field">
            <span>YouTube URL</span>
            <input value={content.social.youtube} onChange={(event) => update({ social: { ...content.social, youtube: event.target.value } })} />
          </label>
          <label className="field">
            <span>Facebook URL</span>
            <input value={content.social.facebook} onChange={(event) => update({ social: { ...content.social, facebook: event.target.value } })} />
          </label>
        </div>
      </details>

      <details className="admin-section">
        <summary>Section headings</summary>
        <label className="field">
          <span>Student work heading</span>
          <input
            value={content.gallerySection.heading}
            onChange={(event) => update({ gallerySection: { ...content.gallerySection, heading: event.target.value } })}
          />
        </label>
        <label className="field">
          <span>Student work intro</span>
          <textarea
            rows={2}
            value={content.gallerySection.intro}
            onChange={(event) => update({ gallerySection: { ...content.gallerySection, intro: event.target.value } })}
          />
        </label>
        <label className="field">
          <span>Contact heading</span>
          <input
            value={content.contactSection.heading}
            onChange={(event) => update({ contactSection: { ...content.contactSection, heading: event.target.value } })}
          />
        </label>
        <label className="field">
          <span>Contact intro</span>
          <textarea
            rows={2}
            value={content.contactSection.intro}
            onChange={(event) => update({ contactSection: { ...content.contactSection, intro: event.target.value } })}
          />
        </label>
      </details>

      <details className="admin-section">
        <summary>Frequently asked questions</summary>
        {content.faqs.map((faq, index) => (
          <div className="admin-list-item" key={index}>
            <div className="admin-list-item__head">
              <span>Question {index + 1}</span>
              <button
                type="button"
                className="is-danger"
                onClick={() => update({ faqs: content.faqs.filter((_, itemIndex) => itemIndex !== index) })}
              >
                Remove
              </button>
            </div>
            <input
              value={faq.q}
              onChange={(event) =>
                update({
                  faqs: content.faqs.map((item, itemIndex) => (itemIndex === index ? { ...item, q: event.target.value } : item)),
                })
              }
            />
            <textarea
              rows={3}
              value={faq.a}
              onChange={(event) =>
                update({
                  faqs: content.faqs.map((item, itemIndex) => (itemIndex === index ? { ...item, a: event.target.value } : item)),
                })
              }
            />
          </div>
        ))}
        <button type="button" className="btn btn--line btn--sm" onClick={() => update({ faqs: [...content.faqs, { q: '', a: '' }] })}>
          ADD QUESTION
        </button>
      </details>

      <details className="admin-section">
        <summary>Privacy policy and terms</summary>
        <label className="field">
          <span>Privacy policy paragraphs (blank line between paragraphs)</span>
          <textarea
            rows={8}
            value={content.legal.privacy.join('\n\n')}
            onChange={(event) =>
              update({ legal: { ...content.legal, privacy: event.target.value.split(/\n\s*\n/).filter(Boolean) } })
            }
          />
        </label>
        <label className="field">
          <span>Terms paragraphs (blank line between paragraphs)</span>
          <textarea
            rows={8}
            value={content.legal.terms.join('\n\n')}
            onChange={(event) => update({ legal: { ...content.legal, terms: event.target.value.split(/\n\s*\n/).filter(Boolean) } })}
          />
        </label>
      </details>

      <div className="admin-savebar">
        <button type="button" className="btn btn--accent" onClick={() => void save()} disabled={saving}>
          {saving ? 'SAVING…' : 'SAVE ALL CHANGES'}
        </button>
        {message && <span className="admin-saved">{message}</span>}
      </div>
    </div>
  );
}

function ListEditor<T extends Record<string, string>>({
  items,
  onChange,
  fields,
  labels,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  fields: (keyof T & string)[];
  labels: string[];
}) {
  return (
    <div className="list-editor">
      {items.map((item, index) => (
        <div className="admin-list-item" key={index}>
          <div className="admin-list-item__head">
            <span>Item {index + 1}</span>
            <button type="button" className="is-danger" onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}>
              Remove
            </button>
          </div>
          {fields.map((field, fieldIndex) => (
            <label className="field" key={field}>
              <span>{labels[fieldIndex]}</span>
              {field === 'text' ? (
                <textarea
                  rows={2}
                  value={item[field] || ''}
                  onChange={(event) =>
                    onChange(items.map((entry, itemIndex) => (itemIndex === index ? { ...entry, [field]: event.target.value } : entry)))
                  }
                />
              ) : (
                <input
                  value={item[field] || ''}
                  onChange={(event) =>
                    onChange(items.map((entry, itemIndex) => (itemIndex === index ? { ...entry, [field]: event.target.value } : entry)))
                  }
                />
              )}
            </label>
          ))}
        </div>
      ))}
      <button
        type="button"
        className="btn btn--line btn--sm"
        onClick={() => onChange([...items, fields.reduce((acc, field) => ({ ...acc, [field]: '' }), {}) as T])}
      >
        ADD ITEM
      </button>
    </div>
  );
}

/* -------------------------------- messages ------------------------------- */

export function MessagesPanel() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    adminApi
      .contacts()
      .then((result) => setMessages(result.contacts))
      .catch((loadError) => setError(loadError instanceof Error ? loadError.message : 'Could not load messages.'));
  }, []);

  const read = async (message: ContactMessage) => {
    const result = await adminApi.markContactRead(message.id);
    setMessages(result.contacts);
  };

  return (
    <div className="admin-page">
      <div className="admin-page__head">
        <div>
          <p className="eyebrow">CONTACT</p>
          <h1 className="display display--sm">WEBSITE MESSAGES</h1>
        </div>
      </div>
      {error && <p className="admin-error">{error}</p>}
      {messages.length === 0 ? (
        <p className="admin-muted">No contact messages yet.</p>
      ) : (
        <div className="admin-messages">
          {messages.map((message) => (
            <article key={message.id} className={`admin-message ${message.status === 'New' ? 'is-new' : ''}`}>
              <div className="admin-message__head">
                <div>
                  <strong>{message.name}</strong>
                  <span className="admin-muted"> · {formatDateTime(message.createdAt)}</span>
                </div>
                <span className={`admin-badge ${message.status === 'New' ? 'is-closed' : 'is-neutral'}`}>{message.status}</span>
              </div>
              <p className="admin-message__subject">{message.subject}</p>
              <p>{message.message}</p>
              <div className="admin-message__foot">
                <a href={`tel:${message.phone}`}>{message.phone}</a>
                {message.email && <a href={`mailto:${message.email}`}>{message.email}</a>}
                {message.status === 'New' && (
                  <button type="button" onClick={() => void read(message)}>
                    Mark as read
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
