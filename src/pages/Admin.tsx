import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../lib/api';
import { APPLICATION_STATUSES, type Application, type ApplicationStatus } from '../../shared/types';
import { formatDateTime } from '../lib/format';
import { PageMeta } from '../components/Common';
import { CoursesPanel, GalleryPanel, ContentPanel, MessagesPanel } from '../components/admin/AdminPanels';

type Tab = 'overview' | 'applications' | 'courses' | 'gallery' | 'content' | 'messages';

const tabs: { id: Tab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'applications', label: 'Admissions' },
  { id: 'courses', label: 'Courses' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'content', label: 'Website content' },
  { id: 'messages', label: 'Messages' },
];

export default function Admin() {
  const [checking, setChecking] = useState(true);
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    adminApi
      .session()
      .then((result) => setAuthed(result.authenticated))
      .catch(() => setAuthed(false))
      .finally(() => setChecking(false));
  }, []);

  if (checking) {
    return (
      <div className="boot">
        <span className="boot__line" />
      </div>
    );
  }

  if (!authed) return <Login onSuccess={() => setAuthed(true)} />;
  return <Dashboard onLogout={() => setAuthed(false)} />;
}

/* --------------------------------- login ---------------------------------- */

function Login({ onSuccess }: { onSuccess: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await adminApi.login(email, password);
      onSuccess();
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'Sign in failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="admin-login">
      <PageMeta title="Academy sign in — Rahul Pawar School of Photography" />
      <div className="admin-login__panel">
        <Link to="/" className="admin-login__brand">
          फोटोवाला
        </Link>
        <p className="eyebrow">ACADEMY ADMINISTRATION</p>
        <h1 className="display display--sm">SIGN IN</h1>
        <form onSubmit={submit}>
          <label className="field">
            <span>Email</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="username"
              required
            />
          </label>
          <label className="field">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button type="submit" className="btn btn--accent btn--block" disabled={busy}>
            {busy ? 'SIGNING IN…' : 'SIGN IN'}
          </button>
        </form>
        <p className="admin-login__note">
          Administrators are created through the server configuration. There is no public registration.
        </p>
        <Link to="/" className="admin-login__back">
          ← Back to website
        </Link>
      </div>
    </div>
  );
}

/* -------------------------------- dashboard ------------------------------- */

function Dashboard({ onLogout }: { onLogout: () => void }) {
  const [tab, setTab] = useState<Tab>('overview');

  const logout = async () => {
    await adminApi.logout().catch(() => undefined);
    onLogout();
  };

  return (
    <div className="admin">
      <PageMeta title="Academy dashboard — Rahul Pawar School of Photography" />
      <header className="admin__bar">
        <div className="admin__identity">
          <span className="admin__brand">फोटोवाला</span>
          <span className="admin__sub">Academy administration</span>
        </div>
        <nav className="admin__tabs" aria-label="Admin sections">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              className={tab === item.id ? 'is-active' : ''}
              onClick={() => setTab(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
        <div className="admin__actions">
          <Link to="/" target="_blank" rel="noopener noreferrer" className="admin__site-link">
            View website ↗
          </Link>
          <button type="button" className="admin__logout" onClick={logout}>
            Sign out
          </button>
        </div>
      </header>

      <main className="admin__main">
        {tab === 'overview' && <Overview onOpenApplications={() => setTab('applications')} />}
        {tab === 'applications' && <ApplicationsPanel />}
        {tab === 'courses' && <CoursesPanel />}
        {tab === 'gallery' && <GalleryPanel />}
        {tab === 'content' && <ContentPanel />}
        {tab === 'messages' && <MessagesPanel />}
      </main>
    </div>
  );
}

/* -------------------------------- overview -------------------------------- */

type OverviewData = Awaited<ReturnType<typeof adminApi.overview>>;

function Overview({ onOpenApplications }: { onOpenApplications: () => void }) {
  const [data, setData] = useState<OverviewData | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    adminApi
      .overview()
      .then(setData)
      .catch((loadError) => setError(loadError instanceof Error ? loadError.message : 'Could not load overview.'));
  }, []);

  if (error) return <p className="admin-error">{error}</p>;
  if (!data) return <p className="admin-muted">Loading academy overview…</p>;

  const { stats } = data;
  const maxCourse = Math.max(1, ...stats.byCourse.map((entry) => entry.count));

  return (
    <div className="admin-page">
      <div className="admin-page__head">
        <div>
          <p className="eyebrow">TODAY</p>
          <h1 className="display display--sm">ACADEMY OVERVIEW</h1>
        </div>
        <div className="admin-badges">
          <span className={`admin-badge ${data.content.admissionsOpen ? 'is-open' : 'is-closed'}`}>
            {data.content.admissionsOpen ? 'Admissions open' : 'Admissions paused'}
          </span>
          <span className={`admin-badge ${data.email.configured ? 'is-open' : 'is-neutral'}`}>
            {data.email.configured ? 'Email alerts on' : 'Email alerts not configured'}
          </span>
        </div>
      </div>

      <div className="stat-grid">
        {[
          { label: 'Total enquiries', value: stats.total },
          { label: 'New', value: stats.new },
          { label: 'Contacted', value: stats.contacted },
          { label: 'Follow-ups pending', value: stats.followUp },
          { label: 'Interested', value: stats.interested },
          { label: 'Admission confirmed', value: stats.confirmed },
        ].map((stat) => (
          <div className="stat" key={stat.label}>
            <span>{stat.label}</span>
            <strong>{stat.value}</strong>
          </div>
        ))}
      </div>

      <div className="admin-columns">
        <section className="admin-card">
          <div className="admin-card__head">
            <h2>Recent enquiries</h2>
            <button type="button" onClick={onOpenApplications}>
              View all
            </button>
          </div>
          {stats.recent.length === 0 ? (
            <p className="admin-muted">No enquiries yet. New applications will appear here.</p>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Applicant</th>
                  <th>Course</th>
                  <th>Status</th>
                  <th>Received</th>
                </tr>
              </thead>
              <tbody>
                {stats.recent.map((application) => (
                  <tr key={application.id}>
                    <td className="mono">{application.ref}</td>
                    <td>{application.fullName}</td>
                    <td>{application.course}</td>
                    <td>
                      <StatusPill status={application.status} />
                    </td>
                    <td>{formatDateTime(application.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className="admin-card">
          <div className="admin-card__head">
            <h2>Course-wise enquiries</h2>
          </div>
          {stats.byCourse.length === 0 ? (
            <p className="admin-muted">No course enquiries yet.</p>
          ) : (
            <ul className="bar-list">
              {stats.byCourse.map((entry) => (
                <li key={entry.course}>
                  <span>{entry.course}</span>
                  <div>
                    <i style={{ width: `${(entry.count / maxCourse) * 100}%` }} />
                  </div>
                  <strong>{entry.count}</strong>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

/* ------------------------------ applications ------------------------------ */

function StatusPill({ status }: { status: string }) {
  const key = status.toLowerCase().replace(/\s+/g, '-');
  return <span className={`status status--${key}`}>{status}</span>;
}

function ApplicationsPanel() {
  const [filters, setFilters] = useState({ q: '', course: '', status: '', from: '', to: '' });
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<Application | null>(null);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState('');

  const courseOptions = useMemo(
    () => Array.from(new Set(applications.map((application) => application.course))).sort(),
    [applications],
  );

  const load = useCallback(async (current: typeof filters) => {
    setLoading(true);
    try {
      const result = await adminApi.applications(current);
      setApplications(result.applications);
      setError('');
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Could not load applications.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(filters), 250);
    return () => window.clearTimeout(timer);
  }, [filters, load]);

  const open = (application: Application) => {
    setSelected(application);
    setNotes(application.notes);
    setSaved('');
  };

  const save = async (patch: { status?: ApplicationStatus; notes?: string }) => {
    if (!selected) return;
    setSaving(true);
    try {
      const result = await adminApi.updateApplication(selected.id, patch);
      setSelected(result.application);
      setApplications((current) =>
        current.map((item) => (item.id === result.application.id ? result.application : item)),
      );
      setSaved('Saved');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page__head">
        <div>
          <p className="eyebrow">ADMISSIONS</p>
          <h1 className="display display--sm">APPLICATION ENQUIRIES</h1>
        </div>
        <a className="btn btn--line btn--sm" href={adminApi.csvUrl(filters)}>
          EXPORT CSV
        </a>
      </div>

      <div className="admin-filters">
        <input
          placeholder="Search name, phone, email or reference"
          value={filters.q}
          onChange={(event) => setFilters({ ...filters, q: event.target.value })}
          aria-label="Search applications"
        />
        <select value={filters.course} onChange={(event) => setFilters({ ...filters, course: event.target.value })} aria-label="Filter by course">
          <option value="">All courses</option>
          {courseOptions.map((course) => (
            <option key={course} value={course}>
              {course}
            </option>
          ))}
        </select>
        <select value={filters.status} onChange={(event) => setFilters({ ...filters, status: event.target.value })} aria-label="Filter by status">
          <option value="">All statuses</option>
          {APPLICATION_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
        <label className="admin-filters__date">
          <span>From</span>
          <input type="date" value={filters.from} onChange={(event) => setFilters({ ...filters, from: event.target.value })} />
        </label>
        <label className="admin-filters__date">
          <span>To</span>
          <input type="date" value={filters.to} onChange={(event) => setFilters({ ...filters, to: event.target.value })} />
        </label>
      </div>

      {error && <p className="admin-error">{error}</p>}

      <div className={`admin-split ${selected ? 'is-open' : ''}`}>
        <section className="admin-card admin-card--flush">
          <div className="admin-card__head">
            <h2>{applications.length} enquiries</h2>
            {loading && <span className="admin-muted">Loading…</span>}
          </div>
          {applications.length === 0 && !loading ? (
            <p className="admin-muted">No applications match these filters.</p>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table admin-table--clickable">
                <thead>
                  <tr>
                    <th>Reference</th>
                    <th>Applicant</th>
                    <th>Mobile</th>
                    <th>Course</th>
                    <th>Status</th>
                    <th>Received</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((application) => (
                    <tr
                      key={application.id}
                      onClick={() => open(application)}
                      className={selected?.id === application.id ? 'is-selected' : ''}
                      tabIndex={0}
                      onKeyDown={(event) => event.key === 'Enter' && open(application)}
                    >
                      <td className="mono">{application.ref}</td>
                      <td>{application.fullName}</td>
                      <td>{application.mobile}</td>
                      <td>{application.course}</td>
                      <td>
                        <StatusPill status={application.status} />
                      </td>
                      <td>{formatDateTime(application.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {selected && (
          <aside className="admin-detail">
            <div className="admin-detail__head">
              <div>
                <p className="eyebrow">REFERENCE</p>
                <strong className="mono">{selected.ref}</strong>
              </div>
              <button type="button" onClick={() => setSelected(null)} aria-label="Close application">
                Close
              </button>
            </div>

            <h2>{selected.fullName}</h2>
            <p className="admin-muted">
              {selected.course} · submitted {formatDateTime(selected.createdAt)}
            </p>

            <label className="field">
              <span>Status</span>
              <select
                value={selected.status}
                onChange={(event) => void save({ status: event.target.value as ApplicationStatus })}
                disabled={saving}
              >
                {APPLICATION_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>

            <dl className="admin-detail__facts">
              <div>
                <dt>Mobile</dt>
                <dd>
                  <a href={`tel:${selected.mobile}`}>{selected.mobile}</a>
                </dd>
              </div>
              {selected.whatsapp && (
                <div>
                  <dt>WhatsApp</dt>
                  <dd>{selected.whatsapp}</dd>
                </div>
              )}
              <div>
                <dt>Email</dt>
                <dd>
                  <a href={`mailto:${selected.email}`}>{selected.email}</a>
                </dd>
              </div>
              <div>
                <dt>City / State</dt>
                <dd>
                  {selected.city}, {selected.state}
                </dd>
              </div>
              <div>
                <dt>Age</dt>
                <dd>{selected.age || 'Not given'}</dd>
              </div>
              <div>
                <dt>Experience</dt>
                <dd>{selected.experience || 'Not given'}</dd>
              </div>
              <div>
                <dt>Used a camera</dt>
                <dd>{selected.usedCamera || 'Not given'}</dd>
              </div>
              <div>
                <dt>Preferred contact</dt>
                <dd>{selected.preferredContact || 'Not given'}</dd>
              </div>
              <div>
                <dt>Owns a device</dt>
                <dd>{selected.ownsDevice || 'Not given'}</dd>
              </div>
            </dl>

            <div className="admin-qa">
              <div>
                <dt>What they want to learn</dt>
                <dd>{selected.learningGoal || '—'}</dd>
              </div>
              <div>
                <dt>Why they want to join</dt>
                <dd>{selected.reason || '—'}</dd>
              </div>
              <div>
                <dt>Questions</dt>
                <dd>{selected.questions || 'None'}</dd>
              </div>
            </div>

            <label className="field">
              <span>Private admin notes</span>
              <textarea value={notes} rows={4} onChange={(event) => setNotes(event.target.value)} />
            </label>
            <div className="admin-detail__actions">
              <button type="button" className="btn btn--accent btn--sm" onClick={() => void save({ notes })} disabled={saving}>
                {saving ? 'SAVING…' : 'SAVE NOTES'}
              </button>
              {saved && <span className="admin-saved">{saved}</span>}
            </div>
            <a className="admin-detail__wa" href={`https://wa.me/91${selected.mobile.replace(/\D/g, '').slice(-10)}`} target="_blank" rel="noopener noreferrer">
              Message applicant on WhatsApp ↗
            </a>
          </aside>
        )}
      </div>
    </div>
  );
}
