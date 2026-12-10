import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSite } from '../context/SiteContext';
import { useOpening } from '../context/OpeningContext';
import { COURSE_CATEGORIES } from '../../shared/types';
import GalleryGrid from '../components/GalleryGrid';
import ContactSection from '../components/ContactSection';
import { Arrow, PageMeta, Reveal, ReplayIntroButton } from '../components/Common';
import { assets } from '../lib/assets';
import { courseEnquiryMessage, waLink } from '../lib/format';

/* ---------------------------------- hero ---------------------------------- */

function Hero() {
  const { content } = useSite();
  const { stage } = useOpening();
  const video = useRef<HTMLVideoElement | null>(null);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    element.muted = muted;
    if (stage === 'done') {
      void element.play().catch(() => undefined);
    } else {
      element.pause();
    }
  }, [stage, muted]);

  const lines = content.hero.headline.split('\n');

  return (
    <section className={`hero ${stage === 'done' ? 'is-ready' : ''}`} id="home">
      <video
        ref={video}
        className="hero__video"
        src={assets.video.academyFilm}
        poster={assets.video.heroPoster}
        muted={muted}
        loop
        playsInline
        preload="metadata"
        aria-hidden="true"
        tabIndex={-1}
      />
      <div className="hero__scrim" aria-hidden="true" />
      <div className="hero__grain" aria-hidden="true" />

      <div className="hero__inner">
        <p className="hero__label">{content.hero.label}</p>
        <h1 className="hero__title">
          {lines.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </h1>
        <p className="hero__sub">{content.hero.subheadline}</p>
        <div className="hero__ctas">
          <a href="#courses" className="btn btn--accent">
            {content.hero.primaryCta}
          </a>
          <Link to="/admissions" className="btn btn--ghost">
            {content.hero.secondaryCta}
          </Link>
        </div>
      </div>

      <div className="hero__foot">
        <span className="hero__location">
          <i aria-hidden="true" />
          {content.hero.location}
        </span>
        <a href="#about" className="hero__scroll" aria-label="Scroll to the academy introduction">
          <span>SCROLL</span>
          <i aria-hidden="true" />
        </a>
        <button
          type="button"
          className="hero__sound"
          onClick={() => setMuted((value) => !value)}
          aria-pressed={!muted}
          aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
        >
          <span className={`sound-bars ${muted ? 'is-muted' : ''}`} aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
          {muted ? 'SOUND OFF' : 'SOUND ON'}
        </button>
      </div>
    </section>
  );
}

/* ---------------------------------- about --------------------------------- */

function About() {
  const { content } = useSite();
  return (
    <section className="about" id="about">
      <div className="shell about__grid">
        <Reveal className="about__visual">
          <figure className="about__portrait">
            <img
              src={content.about.instructor.image || assets.image.instructor}
              alt={`${content.about.instructor.name} at the academy`}
              loading="lazy"
            />
            <figcaption>
              {content.about.instructor.name}
              <span>{content.about.instructor.role}</span>
            </figcaption>
          </figure>
          <img className="about__seal" src={assets.brand.logoSeal} alt="" aria-hidden="true" loading="lazy" />
        </Reveal>

        <div className="about__copy">
          <Reveal>
            <p className="eyebrow">{content.about.eyebrow}</p>
            <h2 className="display about__headline">{content.about.headline}</h2>
          </Reveal>
          {content.about.paragraphs.map((paragraph, index) => (
            <Reveal key={paragraph} delay={0.05 + index * 0.04}>
              <p className="body-copy">{paragraph}</p>
            </Reveal>
          ))}
          <Reveal delay={0.1}>
            <blockquote className="about__quote">{content.about.quote}</blockquote>
          </Reveal>
          <Reveal delay={0.12}>
            <div className="about__instructor">
              <h3>{content.about.instructor.name}</h3>
              <p className="about__role">{content.about.instructor.role}</p>
              <p className="body-copy">{content.about.instructor.bio}</p>
              <p className="about__note">{content.about.instructor.note}</p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* --------------------------------- courses -------------------------------- */

function Courses() {
  const { courses, content } = useSite();
  const [filter, setFilter] = useState('All courses');
  const filtered = useMemo(
    () => (filter === 'All courses' ? courses : courses.filter((course) => course.category === filter)),
    [courses, filter],
  );

  return (
    <section className="courses" id="courses">
      <div className="shell">
        <div className="section-head">
          <Reveal>
            <p className="eyebrow">COURSES · {String(courses.length).padStart(2, '0')}</p>
            <h2 className="display">CHOOSE WHAT YOU WANT TO MASTER.</h2>
          </Reveal>
          <Reveal delay={0.06} className="section-head__aside">
            <p className="body-copy">
              Photography, editing and cinematography, taught as practical crafts. Course details are overviews and are
              confirmed by the academy.
            </p>
          </Reveal>
        </div>

        <div className="filters filters--courses" role="group" aria-label="Filter courses">
          {['All courses', ...COURSE_CATEGORIES].map((category) => (
            <button
              key={category}
              type="button"
              className={`filter ${filter === category ? 'is-active' : ''}`}
              onClick={() => setFilter(category)}
              aria-pressed={filter === category}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="course-grid">
          {filtered.map((course, index) => (
            <Reveal key={course.id} className={`course-card course-card--${(index % 7) + 1}`} delay={(index % 3) * 0.05}>
              <Link to={`/courses/${course.slug}`} className="course-card__media" data-cursor="OPEN">
                <img src={course.image || assets.image.lens} alt={`${course.title} at the academy`} loading="lazy" />
                <span className="course-card__number">{course.number}</span>
              </Link>
              <div className="course-card__body">
                <p className="course-card__category">{course.category}</p>
                <h3>
                  <Link to={`/courses/${course.slug}`}>{course.title}</Link>
                </h3>
                <p>{course.description}</p>
                <div className="course-card__actions">
                  <Link to={`/courses/${course.slug}`} className="text-link">
                    Learn more <Arrow />
                  </Link>
                  <Link
                    to={`/admissions?course=${course.slug}`}
                    className="text-link text-link--accent"
                    aria-label={`Apply for ${course.title}`}
                  >
                    Apply for this course
                  </Link>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        {filtered.length === 0 && <p className="empty-note">No course is published in this category yet.</p>}

        {!content.admissions.open && <p className="notice">{content.admissions.closedMessage}</p>}
      </div>
    </section>
  );
}

/* ------------------------------- student work ------------------------------ */

function Work() {
  const { gallery, content, loading } = useSite();
  return (
    <section className="work" id="work">
      <div className="shell">
        <div className="section-head">
          <Reveal>
            <p className="eyebrow">STUDENT WORK</p>
            <h2 className="display">{content.gallerySection.heading}</h2>
          </Reveal>
          <Reveal delay={0.06} className="section-head__aside">
            <p className="body-copy">{content.gallerySection.intro}</p>
            <Link to="/gallery" className="btn btn--line">
              VIEW THE FULL GALLERY
            </Link>
          </Reveal>
        </div>
        {!loading && <GalleryGrid items={gallery} limit={6} />}
      </div>
    </section>
  );
}

/* ---------------------------- learning experience -------------------------- */

function Learning() {
  const { content } = useSite();
  const [filmOpen, setFilmOpen] = useState(false);

  useEffect(() => {
    if (!filmOpen) return;
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setFilmOpen(false);
    document.addEventListener('keydown', onKey);
    document.body.classList.add('is-locked');
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('is-locked');
    };
  }, [filmOpen]);

  return (
    <section className="learning" id="learning">
      <div className="shell">
        <div className="learning__head">
          <Reveal>
            <p className="eyebrow">LEARNING EXPERIENCE</p>
            <h2 className="display">{content.experience.heading}</h2>
          </Reveal>
          <Reveal delay={0.06}>
            <p className="body-copy">{content.experience.intro}</p>
            <button type="button" className="btn btn--line" onClick={() => setFilmOpen(true)}>
              <span className="play-dot" aria-hidden="true" /> WATCH THE ACADEMY FILM
            </button>
          </Reveal>
        </div>

        <div className="learning__rows">
          {content.experience.items.map((item, index) => (
            <Reveal key={item.title} className="learning-row" delay={0.03}>
              <span className="learning-row__index">{String(index + 1).padStart(2, '0')}</span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
              <div className="learning-row__media">
                <img src={item.image} alt={item.title} loading="lazy" />
              </div>
            </Reveal>
          ))}
        </div>
      </div>

      {filmOpen && (
        <div className="film-modal" role="dialog" aria-modal="true" aria-label="Academy film">
          <button type="button" className="film-modal__close" onClick={() => setFilmOpen(false)} aria-label="Close film">
            Close
          </button>
          <video src={assets.video.academyFilm} poster={assets.video.heroPoster} controls autoPlay playsInline muted />
        </div>
      )}
    </section>
  );
}

/* ---------------------------------- why ---------------------------------- */

function Why() {
  const { content } = useSite();
  return (
    <section className="why" id="why">
      <div className="shell why__grid">
        <Reveal className="why__intro">
          <p className="eyebrow">WHY THE ACADEMY</p>
          <h2 className="display">{content.why.heading}</h2>
          <p className="body-copy">{content.why.intro}</p>
          <ReplayIntroButton />
        </Reveal>
        <div className="why__list">
          {content.why.items.map((item, index) => (
            <Reveal key={item.title} delay={index * 0.03} className="why__item">
              <span>{String(index + 1).padStart(2, '0')}</span>
              <div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------- admission band ---------------------------- */

function AdmissionBand() {
  const { content, courses } = useSite();
  const navigate = useNavigate();
  return (
    <section className="admission-band">
      <div className="shell admission-band__inner">
        <Reveal>
          <p className="eyebrow">{content.admissions.open ? 'ADMISSION ENQUIRIES OPEN' : 'ADMISSION ENQUIRIES PAUSED'}</p>
          <h2 className="display">
            {content.admissions.open ? 'YOUR FIRST FRAME STARTS HERE.' : 'SPEAK TO THE ACADEMY.'}
          </h2>
        </Reveal>
        <Reveal delay={0.08} className="admission-band__side">
          <p>{content.admissions.open ? content.admissions.availabilityNote : content.admissions.closedMessage}</p>
          <div className="admission-band__actions">
            {content.admissions.open ? (
              <Link to="/admissions" className="btn btn--accent">
                START AN APPLICATION
              </Link>
            ) : (
              <a className="btn btn--accent" href={`tel:${content.contact.phone}`}>
                CALL {content.contact.phoneDisplay}
              </a>
            )}
            <a
              className="btn btn--ghost"
              href={waLink(courseEnquiryMessage(courses[0]?.title))}
              target="_blank"
              rel="noopener noreferrer"
            >
              WHATSAPP THE ACADEMY
            </a>
          </div>
        </Reveal>
      </div>
      <button type="button" className="admission-band__line" onClick={() => navigate('/admissions')} aria-hidden="true" tabIndex={-1} />
    </section>
  );
}

/* ----------------------------------- FAQ ---------------------------------- */

function FAQ() {
  const { content } = useSite();
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="faq" id="faq">
      <div className="shell faq__grid">
        <Reveal className="faq__intro">
          <p className="eyebrow">QUESTIONS</p>
          <h2 className="display">BEFORE YOU JOIN.</h2>
          <p className="body-copy">
            Answers use confirmed academy information. For fees, batches and schedules, speak to the academy directly.
          </p>
        </Reveal>
        <div className="faq__list">
          {content.faqs.map((faq, index) => {
            const expanded = open === index;
            return (
              <div className={`faq__item ${expanded ? 'is-open' : ''}`} key={faq.q}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={`faq-panel-${index}`}
                    id={`faq-button-${index}`}
                    onClick={() => setOpen(expanded ? null : index)}
                  >
                    <span className="faq__index">{String(index + 1).padStart(2, '0')}</span>
                    <span className="faq__q">{faq.q}</span>
                    <span className="faq__sign" aria-hidden="true" />
                  </button>
                </h3>
                <div
                  id={`faq-panel-${index}`}
                  role="region"
                  aria-labelledby={`faq-button-${index}`}
                  className="faq__panel"
                  hidden={!expanded}
                >
                  <p>{faq.a}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------- page ---------------------------------- */

export default function Home() {
  const { content } = useSite();
  return (
    <>
      <PageMeta
        title="Rahul Pawar School of Photography — Photography Academy in Chinchwad, Pune"
        description="फोटोवाला — Rahul Pawar School of Photography in Chinchwad, Pune. Photography classes, cinematography courses, Photoshop and video editing with practical creative education."
        image="/assets/brand/og-image.jpg"
      />
      <Hero />
      <div className="ticker" aria-hidden="true">
        <span>PHOTOGRAPHY</span>
        <i />
        <span>CINEMATOGRAPHY</span>
        <i />
        <span>EDITING</span>
        <i />
        <span>VISUAL STORYTELLING</span>
        <i />
        <span>CHINCHWAD · PUNE</span>
      </div>
      <About />
      <Courses />
      <Work />
      <Learning />
      <Why />
      <AdmissionBand />
      <FAQ />
      <ContactSection />
      <p className="sr-only">{content.brand.fullName}</p>
    </>
  );
}
