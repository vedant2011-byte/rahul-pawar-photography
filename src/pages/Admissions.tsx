import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { useSite } from '../context/SiteContext';
import { COURSE_CATEGORIES, type Application } from '../../shared/types';
import { api } from '../lib/api';
import { PageMeta } from '../components/Common';
import { applicationWhatsAppMessage, formatDate, telLink, waLink } from '../lib/format';

type FormState = {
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

const emptyForm: FormState = {
  fullName: '',
  mobile: '',
  whatsapp: '',
  email: '',
  age: '',
  city: '',
  state: 'Maharashtra',
  course: '',
  learningCategory: '',
  experience: '',
  usedCamera: '',
  learningGoal: '',
  reason: '',
  ownsDevice: '',
  preferredContact: 'Phone',
  questions: '',
  consent: false,
};

const DRAFT_KEY = 'fotowala_application_draft';
const states = [
  'Maharashtra',
  'Karnataka',
  'Gujarat',
  'Goa',
  'Madhya Pradesh',
  'Telangana',
  'Andhra Pradesh',
  'Tamil Nadu',
  'Kerala',
  'Rajasthan',
  'Delhi',
  'Uttar Pradesh',
  'West Bengal',
  'Punjab',
  'Haryana',
  'Other',
];

type Errors = Partial<Record<keyof FormState, string>>;

function validateStep(step: number, form: FormState): Errors {
  const errors: Errors = {};
  const phone = form.mobile.replace(/[\s-]/g, '').replace(/^\+?91(?=\d{10}$)/, '');
  if (step === 1) {
    if (form.fullName.trim().length < 2) errors.fullName = 'Enter your full name.';
    if (!/^[6-9]\d{9}$/.test(phone)) errors.mobile = 'Enter a valid 10-digit Indian mobile number.';
    if (form.whatsapp.trim()) {
      const wa = form.whatsapp.replace(/[\s-]/g, '').replace(/^\+?91(?=\d{10}$)/, '');
      if (!/^[6-9]\d{9}$/.test(wa)) errors.whatsapp = 'Enter a valid WhatsApp number, or leave it empty.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(form.email.trim())) errors.email = 'Enter a valid email address.';
    if (!form.city.trim()) errors.city = 'Enter your city.';
    if (!form.state.trim()) errors.state = 'Select your state.';
  }
  if (step === 2) {
    if (!form.course) errors.course = 'Select the course you are interested in.';
    if (!form.experience) errors.experience = 'Select your experience level.';
    if (form.learningGoal.trim().length < 10) errors.learningGoal = 'Tell us what you want to learn (at least 10 characters).';
  }
  if (step === 3) {
    if (form.reason.trim().length < 10) errors.reason = 'Tell us why you are interested (at least 10 characters).';
    if (!form.preferredContact) errors.preferredContact = 'Choose how you prefer to be contacted.';
  }
  if (step === 4 && !form.consent) errors.consent = 'Please give consent so the academy can contact you.';
  return errors;
}

/* -------------------------------- success -------------------------------- */

function Success({ application, duplicate }: { application: Application; duplicate: boolean }) {
  return (
    <div className="success" role="status" aria-live="polite">
      <div className="success__line" aria-hidden="true" />
      <div className="success__inner">
        <div className="success__mark" aria-hidden="true">
          <svg viewBox="0 0 80 80" width="80" height="80">
            <circle cx="40" cy="40" r="38" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
            <path d="M24 41l11 11 21-23" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" />
          </svg>
        </div>
        <p className="eyebrow">REFERENCE {application.ref}</p>
        <h1 className="success__title">APPLICATION RECEIVED.</h1>
        <p className="success__lead">Thank you for your interest in Rahul Pawar School of Photography.</p>
        <p className="success__text">
          {duplicate
            ? 'This enquiry was already received, so we have kept your original application. Our team will contact you using the details you provided.'
            : 'Your admission enquiry has been submitted successfully. Our team will contact you using the details you provided.'}
        </p>
        <dl className="success__facts">
          <div>
            <dt>Applicant</dt>
            <dd>{application.fullName}</dd>
          </div>
          <div>
            <dt>Course</dt>
            <dd>{application.course}</dd>
          </div>
          <div>
            <dt>Reference</dt>
            <dd>{application.ref}</dd>
          </div>
          <div>
            <dt>Submitted</dt>
            <dd>{formatDate(application.createdAt)}</dd>
          </div>
          <div>
            <dt>Academy</dt>
            <dd>+91 8668358291</dd>
          </div>
        </dl>
        <p className="success__closing">Your creative journey could begin here.</p>
        <div className="success__actions">
          <Link to="/" className="btn btn--line">
            BACK TO HOMEPAGE
          </Link>
          <a
            className="btn btn--accent"
            href={waLink(applicationWhatsAppMessage(application.ref, application.fullName, application.course))}
            target="_blank"
            rel="noopener noreferrer"
          >
            CONTACT ACADEMY ON WHATSAPP
          </a>
        </div>
        <p className="success__note">
          Keep your reference number. For anything urgent, call <a href={telLink}>+91 8668358291</a>.
        </p>
      </div>
    </div>
  );
}

/* ---------------------------------- page ---------------------------------- */

export default function Admissions() {
  const { content, courses } = useSite();
  const [params] = useSearchParams();
  const reduce = useReducedMotion();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'error'>('idle');
  const [serverError, setServerError] = useState('');
  const [result, setResult] = useState<{ application: Application; duplicate: boolean } | null>(null);
  const [restored, setRestored] = useState(false);
  const topRef = useRef<HTMLDivElement | null>(null);
  const headingRef = useRef<HTMLHeadingElement | null>(null);

  const courseParam = params.get('course') || '';

  useEffect(() => {
    let draft: Partial<FormState> = {};
    try {
      draft = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || '{}') as Partial<FormState>;
    } catch {
      draft = {};
    }
    const matched = courses.find((course) => course.slug === courseParam);
    setForm((current) => ({
      ...current,
      ...draft,
      consent: false,
      course: matched ? matched.title : draft.course || '',
    }));
    if (Object.keys(draft).length > 0) setRestored(true);
    // Restore once, when the course list is available.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courses.length, courseParam]);

  useEffect(() => {
    if (!restored) return;
    const { consent, ...safe } = form;
    void consent;
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(safe));
    } catch {
      /* storage is optional */
    }
  }, [form, restored]);

  const selectedCourse = useMemo(
    () => courses.find((course) => course.title === form.course) || null,
    [courses, form.course],
  );

  const update = (field: keyof FormState, value: string | boolean) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: '' }));
  };

  const goTo = (next: number) => {
    setStep(next);
    setErrors({});
    window.setTimeout(() => {
      topRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      headingRef.current?.focus({ preventScroll: true });
    }, 40);
  };

  const next = () => {
    const found = validateStep(step, form);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      const first = Object.keys(found)[0];
      document.getElementById(`field-${first}`)?.focus();
      return;
    }
    goTo(Math.min(4, step + 1));
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (status === 'sending') return;
    const found = validateStep(4, form);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }
    setStatus('sending');
    setServerError('');
    try {
      const response = await api.submitApplication({ ...form, company: '' });
      setResult({ application: response.application, duplicate: response.duplicate });
      sessionStorage.removeItem(DRAFT_KEY);
      window.scrollTo({ top: 0, behavior: 'auto' });
    } catch (error) {
      setStatus('error');
      setServerError(error instanceof Error ? error.message : 'The application could not be sent.');
    }
  };

  if (result) {
    return (
      <div className="page page--admissions">
        <PageMeta title="Application received — Rahul Pawar School of Photography" />
        <Success application={result.application} duplicate={result.duplicate} />
      </div>
    );
  }

  return (
    <div className="page page--admissions">
      <PageMeta
        title="Admission Enquiry — Rahul Pawar School of Photography, Chinchwad"
        description="Apply for photography, cinematography, editing and specialised courses at Rahul Pawar School of Photography in Chinchwad, Pune."
      />

      <section className="admission-hero">
        <div className="shell">
          <p className="eyebrow">ADMISSION ENQUIRY</p>
          <h1 className="display">START WITH A CONVERSATION.</h1>
          <p className="lead">
            Tell us what you want to learn. The academy team will contact you with course and batch information.
          </p>
        </div>
      </section>

      <section className="admission section" ref={topRef}>
        <div className="shell admission__grid">
          <aside className="admission__aside">
            <div className="admission__progress">
              <p className="eyebrow">
                STEP {String(step).padStart(2, '0')} / 04
              </p>
              <div className="admission__bar" aria-hidden="true">
                <span style={{ transform: `scaleX(${step / 4})` }} />
              </div>
              <ol className="admission__steps">
                {['Personal information', 'Course interest', 'Learning details', 'Review and submit'].map((label, index) => (
                  <li key={label} className={step === index + 1 ? 'is-current' : step > index + 1 ? 'is-done' : ''}>
                    <span>{String(index + 1).padStart(2, '0')}</span>
                    {label}
                  </li>
                ))}
              </ol>
            </div>
            <div className="admission__help">
              <p>Prefer to speak first?</p>
              <a href={telLink} className="text-link">
                +91 8668358291
              </a>
              <a
                href={waLink('Hello, I would like to know about admissions at Rahul Pawar School of Photography.')}
                target="_blank"
                rel="noopener noreferrer"
                className="text-link"
              >
                WhatsApp the academy
              </a>
            </div>
          </aside>

          <div className="admission__form-wrap">
            {!content.admissions.open ? (
              <div className="admission__closed">
                <p className="eyebrow">ENQUIRIES PAUSED</p>
                <h2 className="display display--sm">THE ACADEMY IS NOT TAKING NEW ENQUIRIES RIGHT NOW.</h2>
                <p className="body-copy">{content.admissions.closedMessage}</p>
                <a className="btn btn--accent" href={telLink}>
                  CALL +91 8668358291
                </a>
              </div>
            ) : (
              <form onSubmit={submit} noValidate>
                {restored && step === 1 && (
                  <p className="draft-note">Your earlier answers are restored. You can change anything.</p>
                )}

                <motion.div
                  key={step}
                  initial={reduce ? undefined : { opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                >
                    <h2 className="display display--sm admission__title" tabIndex={-1} ref={headingRef}>
                      {step === 1 && 'PERSONAL INFORMATION'}
                      {step === 2 && 'COURSE INTEREST'}
                      {step === 3 && 'LEARNING DETAILS'}
                      {step === 4 && 'REVIEW AND SUBMIT'}
                    </h2>

                    {step === 1 && (
                      <div className="form-grid">
                        <label className="field field--full">
                          <span>Full name</span>
                          <input
                            id="field-fullName"
                            value={form.fullName}
                            onChange={(event) => update('fullName', event.target.value)}
                            autoComplete="name"
                            aria-invalid={Boolean(errors.fullName)}
                          />
                          {errors.fullName && <em className="field__error">{errors.fullName}</em>}
                        </label>
                        <label className="field">
                          <span>Mobile number</span>
                          <input
                            id="field-mobile"
                            value={form.mobile}
                            onChange={(event) => update('mobile', event.target.value)}
                            inputMode="tel"
                            autoComplete="tel"
                            placeholder="10-digit number"
                            aria-invalid={Boolean(errors.mobile)}
                          />
                          {errors.mobile && <em className="field__error">{errors.mobile}</em>}
                        </label>
                        <label className="field">
                          <span>WhatsApp number <i>optional</i></span>
                          <input
                            id="field-whatsapp"
                            value={form.whatsapp}
                            onChange={(event) => update('whatsapp', event.target.value)}
                            inputMode="tel"
                            aria-invalid={Boolean(errors.whatsapp)}
                          />
                          {errors.whatsapp && <em className="field__error">{errors.whatsapp}</em>}
                        </label>
                        <label className="field field--full">
                          <span>Email address</span>
                          <input
                            id="field-email"
                            value={form.email}
                            onChange={(event) => update('email', event.target.value)}
                            type="email"
                            autoComplete="email"
                            aria-invalid={Boolean(errors.email)}
                          />
                          {errors.email && <em className="field__error">{errors.email}</em>}
                        </label>
                        <label className="field">
                          <span>Age <i>optional</i></span>
                          <input
                            id="field-age"
                            value={form.age}
                            onChange={(event) => update('age', event.target.value)}
                            placeholder="e.g. 22 or 18–24"
                          />
                        </label>
                        <label className="field">
                          <span>City</span>
                          <input
                            id="field-city"
                            value={form.city}
                            onChange={(event) => update('city', event.target.value)}
                            autoComplete="address-level2"
                            aria-invalid={Boolean(errors.city)}
                          />
                          {errors.city && <em className="field__error">{errors.city}</em>}
                        </label>
                        <label className="field field--full">
                          <span>State</span>
                          <select
                            id="field-state"
                            value={form.state}
                            onChange={(event) => update('state', event.target.value)}
                            aria-invalid={Boolean(errors.state)}
                          >
                            {states.map((state) => (
                              <option key={state} value={state}>
                                {state}
                              </option>
                            ))}
                          </select>
                          {errors.state && <em className="field__error">{errors.state}</em>}
                        </label>
                      </div>
                    )}

                    {step === 2 && (
                      <div className="form-grid">
                        <label className="field field--full">
                          <span>Course</span>
                          <select
                            id="field-course"
                            value={form.course}
                            onChange={(event) => update('course', event.target.value)}
                            aria-invalid={Boolean(errors.course)}
                          >
                            <option value="">Select a course</option>
                            {courses.map((course) => (
                              <option key={course.id} value={course.title}>
                                {course.title}
                              </option>
                            ))}
                          </select>
                          {errors.course && <em className="field__error">{errors.course}</em>}
                        </label>
                        <label className="field field--full">
                          <span>Preferred learning area <i>optional</i></span>
                          <select value={form.learningCategory} onChange={(event) => update('learningCategory', event.target.value)}>
                            <option value="">Not sure yet</option>
                            {COURSE_CATEGORIES.map((category) => (
                              <option key={category} value={category}>
                                {category}
                              </option>
                            ))}
                          </select>
                        </label>
                        <fieldset className="field field--full choice">
                          <legend>Current experience level</legend>
                          <div className="choice__options" id="field-experience">
                            {['Beginner', 'Intermediate', 'Experienced'].map((level) => (
                              <label key={level} className={`choice__option ${form.experience === level ? 'is-selected' : ''}`}>
                                <input
                                  type="radio"
                                  name="experience"
                                  value={level}
                                  checked={form.experience === level}
                                  onChange={() => update('experience', level)}
                                />
                                <span>{level}</span>
                              </label>
                            ))}
                          </div>
                          {errors.experience && <em className="field__error">{errors.experience}</em>}
                        </fieldset>
                        <label className="field field--full">
                          <span>Have you used a camera before?</span>
                          <select value={form.usedCamera} onChange={(event) => update('usedCamera', event.target.value)}>
                            <option value="">Select an answer</option>
                            <option value="Yes">Yes</option>
                            <option value="No">No</option>
                            <option value="A little">A little</option>
                          </select>
                        </label>
                        <label className="field field--full">
                          <span>What do you want to learn?</span>
                          <textarea
                            id="field-learningGoal"
                            value={form.learningGoal}
                            onChange={(event) => update('learningGoal', event.target.value)}
                            rows={4}
                            placeholder="For example: camera basics, portraits, cinematic video, editing…"
                            aria-invalid={Boolean(errors.learningGoal)}
                          />
                          {errors.learningGoal && <em className="field__error">{errors.learningGoal}</em>}
                        </label>
                      </div>
                    )}

                    {step === 3 && (
                      <div className="form-grid">
                        <label className="field field--full">
                          <span>Why are you interested in joining?</span>
                          <textarea
                            id="field-reason"
                            value={form.reason}
                            onChange={(event) => update('reason', event.target.value)}
                            rows={4}
                            aria-invalid={Boolean(errors.reason)}
                          />
                          {errors.reason && <em className="field__error">{errors.reason}</em>}
                        </label>
                        <label className="field field--full">
                          <span>Do you own a camera or a phone suitable for photography? <i>optional</i></span>
                          <input value={form.ownsDevice} onChange={(event) => update('ownsDevice', event.target.value)} />
                        </label>
                        <fieldset className="field field--full choice">
                          <legend>Preferred way to contact you</legend>
                          <div className="choice__options" id="field-preferredContact">
                            {['Phone', 'WhatsApp', 'Email'].map((option) => (
                              <label key={option} className={`choice__option ${form.preferredContact === option ? 'is-selected' : ''}`}>
                                <input
                                  type="radio"
                                  name="preferredContact"
                                  value={option}
                                  checked={form.preferredContact === option}
                                  onChange={() => update('preferredContact', option)}
                                />
                                <span>{option}</span>
                              </label>
                            ))}
                          </div>
                          {errors.preferredContact && <em className="field__error">{errors.preferredContact}</em>}
                        </fieldset>
                        <label className="field field--full">
                          <span>Any additional questions? <i>optional</i></span>
                          <textarea value={form.questions} onChange={(event) => update('questions', event.target.value)} rows={3} />
                        </label>
                      </div>
                    )}

                    {step === 4 && (
                      <div className="review">
                        <div className="review__block">
                          <div className="review__head">
                            <h3>Personal information</h3>
                            <button type="button" onClick={() => goTo(1)}>
                              Edit
                            </button>
                          </div>
                          <dl>
                            <div>
                              <dt>Name</dt>
                              <dd>{form.fullName}</dd>
                            </div>
                            <div>
                              <dt>Mobile</dt>
                              <dd>{form.mobile}</dd>
                            </div>
                            {form.whatsapp && (
                              <div>
                                <dt>WhatsApp</dt>
                                <dd>{form.whatsapp}</dd>
                              </div>
                            )}
                            <div>
                              <dt>Email</dt>
                              <dd>{form.email}</dd>
                            </div>
                            <div>
                              <dt>Age</dt>
                              <dd>{form.age || 'Not given'}</dd>
                            </div>
                            <div>
                              <dt>City</dt>
                              <dd>
                                {form.city}, {form.state}
                              </dd>
                            </div>
                          </dl>
                        </div>

                        <div className="review__block">
                          <div className="review__head">
                            <h3>Course interest</h3>
                            <button type="button" onClick={() => goTo(2)}>
                              Edit
                            </button>
                          </div>
                          <dl>
                            <div>
                              <dt>Course</dt>
                              <dd>{form.course}</dd>
                            </div>
                            <div>
                              <dt>Learning area</dt>
                              <dd>{form.learningCategory || 'Not sure yet'}</dd>
                            </div>
                            <div>
                              <dt>Experience</dt>
                              <dd>{form.experience}</dd>
                            </div>
                            <div>
                              <dt>Used a camera</dt>
                              <dd>{form.usedCamera || 'Not given'}</dd>
                            </div>
                            <div>
                              <dt>Wants to learn</dt>
                              <dd>{form.learningGoal}</dd>
                            </div>
                          </dl>
                        </div>

                        <div className="review__block">
                          <div className="review__head">
                            <h3>Learning details</h3>
                            <button type="button" onClick={() => goTo(3)}>
                              Edit
                            </button>
                          </div>
                          <dl>
                            <div>
                              <dt>Why joining</dt>
                              <dd>{form.reason}</dd>
                            </div>
                            <div>
                              <dt>Owns a device</dt>
                              <dd>{form.ownsDevice || 'Not given'}</dd>
                            </div>
                            <div>
                              <dt>Preferred contact</dt>
                              <dd>{form.preferredContact}</dd>
                            </div>
                            <div>
                              <dt>Questions</dt>
                              <dd>{form.questions || 'None'}</dd>
                            </div>
                          </dl>
                        </div>

                        <label className="consent" htmlFor="field-consent">
                          <input
                            id="field-consent"
                            type="checkbox"
                            checked={form.consent}
                            onChange={(event) => update('consent', event.target.checked)}
                            aria-invalid={Boolean(errors.consent)}
                          />
                          <span>
                            I agree that Rahul Pawar School of Photography may contact me about this enquiry. Read the{' '}
                            <Link to="/privacy" target="_blank" rel="noopener noreferrer">
                              privacy policy
                            </Link>
                            .
                          </span>
                        </label>
                        {errors.consent && <em className="field__error">{errors.consent}</em>}

                        {status === 'error' && (
                          <div className="form-error" role="alert">
                            <p>{serverError}</p>
                            <p>Your answers are still here. Check your connection and send again.</p>
                          </div>
                        )}
                      </div>
                    )}
                </motion.div>

                <div className="admission__nav">
                  {step > 1 ? (
                    <button type="button" className="btn btn--ghost" onClick={() => goTo(step - 1)}>
                      BACK
                    </button>
                  ) : (
                    <span />
                  )}
                  {step < 4 ? (
                    <button type="button" className="btn btn--accent" onClick={next}>
                      CONTINUE
                    </button>
                  ) : (
                    <button type="submit" className="btn btn--accent" disabled={status === 'sending'}>
                      {status === 'sending' ? 'SUBMITTING…' : status === 'error' ? 'TRY AGAIN' : 'SUBMIT APPLICATION'}
                    </button>
                  )}
                </div>
                <p className="admission__privacy">
                  We use your details only to respond to this enquiry. Selected course: {selectedCourse?.title || 'Not selected'}.
                </p>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
