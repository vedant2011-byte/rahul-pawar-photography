import { useState, type FormEvent } from 'react';
import { useSite } from '../context/SiteContext';
import { api } from '../lib/api';
import { courseEnquiryMessage, telLink, waLink } from '../lib/format';
import { Reveal } from './Common';

type FieldErrors = Record<string, string>;

export default function ContactSection() {
  const { content } = useSite();
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [error, setError] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [form, setForm] = useState({ name: '', phone: '', email: '', subject: '', message: '', company: '' });

  const update = (field: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: '' }));
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (status === 'sending') return;
    const nextErrors: FieldErrors = {};
    if (form.name.trim().length < 2) nextErrors.name = 'Enter your name.';
    if (!/^(\+91)?[6-9]\d{9}$/.test(form.phone.replace(/[\s-]/g, ''))) nextErrors.phone = 'Enter a valid 10-digit mobile number.';
    if (form.email && !/^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(form.email)) nextErrors.email = 'Enter a valid email address.';
    if (!form.subject.trim()) nextErrors.subject = 'Add a subject.';
    if (form.message.trim().length < 10) nextErrors.message = 'Write at least 10 characters.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setStatus('sending');
    setError('');
    try {
      await api.submitContact(form);
      setStatus('sent');
      setForm({ name: '', phone: '', email: '', subject: '', message: '', company: '' });
    } catch (submitError) {
      setStatus('error');
      setError(submitError instanceof Error ? submitError.message : 'The message could not be sent.');
    }
  };

  return (
    <section className="contact" id="contact">
      <div className="shell contact__grid">
        <Reveal className="contact__intro">
          <p className="eyebrow">CONTACT</p>
          <h2 className="display">{content.contactSection.heading}</h2>
          <p className="lead">{content.contactSection.intro}</p>

          <div className="contact__details">
            <div>
              <span className="detail-label">Academy</span>
              <p className="detail-value">{content.brand.fullName}</p>
            </div>
            <div>
              <span className="detail-label">Address</span>
              <p className="detail-value">{content.contact.address}</p>
              <a
                className="text-link"
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(content.contact.mapsQuery)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Get directions
              </a>
            </div>
            <div className="contact__actions">
              <a className="btn btn--line" href={telLink}>
                CALL {content.contact.phoneDisplay}
              </a>
              <a
                className="btn btn--line"
                href={waLink(courseEnquiryMessage())}
                target="_blank"
                rel="noopener noreferrer"
              >
                WHATSAPP
              </a>
            </div>
          </div>
        </Reveal>

        <Reveal className="contact__form-wrap" delay={0.08}>
          {status === 'sent' ? (
            <div className="contact__success" role="status">
              <span className="contact__success-mark" aria-hidden="true">✓</span>
              <h3>Message received.</h3>
              <p>Thank you. The academy team will get back to you on the number you provided.</p>
              <button type="button" className="btn btn--line" onClick={() => setStatus('idle')}>
                SEND ANOTHER MESSAGE
              </button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate>
              <div className="field-row">
                <label className="field">
                  <span>Name</span>
                  <input
                    value={form.name}
                    onChange={(event) => update('name', event.target.value)}
                    autoComplete="name"
                    aria-invalid={Boolean(errors.name)}
                  />
                  {errors.name && <em className="field__error">{errors.name}</em>}
                </label>
                <label className="field">
                  <span>Phone</span>
                  <input
                    value={form.phone}
                    onChange={(event) => update('phone', event.target.value)}
                    inputMode="tel"
                    autoComplete="tel"
                    aria-invalid={Boolean(errors.phone)}
                  />
                  {errors.phone && <em className="field__error">{errors.phone}</em>}
                </label>
              </div>
              <label className="field">
                <span>Email <i>optional</i></span>
                <input
                  value={form.email}
                  onChange={(event) => update('email', event.target.value)}
                  type="email"
                  autoComplete="email"
                  aria-invalid={Boolean(errors.email)}
                />
                {errors.email && <em className="field__error">{errors.email}</em>}
              </label>
              <label className="field">
                <span>Subject</span>
                <input
                  value={form.subject}
                  onChange={(event) => update('subject', event.target.value)}
                  aria-invalid={Boolean(errors.subject)}
                />
                {errors.subject && <em className="field__error">{errors.subject}</em>}
              </label>
              <label className="field">
                <span>Message</span>
                <textarea
                  value={form.message}
                  onChange={(event) => update('message', event.target.value)}
                  rows={4}
                  aria-invalid={Boolean(errors.message)}
                />
                {errors.message && <em className="field__error">{errors.message}</em>}
              </label>
              <label className="hp" aria-hidden="true">
                Company
                <input tabIndex={-1} autoComplete="off" value={form.company} onChange={(event) => update('company', event.target.value)} />
              </label>
              {status === 'error' && <p className="form-error" role="alert">{error}</p>}
              <button type="submit" className="btn btn--accent" disabled={status === 'sending'}>
                {status === 'sending' ? 'SENDING…' : 'SEND MESSAGE'}
              </button>
            </form>
          )}
        </Reveal>
      </div>
    </section>
  );
}
