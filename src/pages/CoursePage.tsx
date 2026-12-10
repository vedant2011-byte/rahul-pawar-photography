import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../lib/api';
import { useSite } from '../context/SiteContext';
import type { Course } from '../../shared/types';
import { Arrow, PageMeta, Reveal } from '../components/Common';
import { assets } from '../lib/assets';
import { courseEnquiryMessage, waLink } from '../lib/format';

export default function CoursePage() {
  const { slug = '' } = useParams();
  const { content } = useSite();
  const [course, setCourse] = useState<Course | null>(null);
  const [related, setRelated] = useState<Course[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'missing'>('loading');

  useEffect(() => {
    let active = true;
    setStatus('loading');
    api
      .course(slug)
      .then((result) => {
        if (!active) return;
        setCourse(result.course);
        setRelated(result.related);
        setStatus('ready');
      })
      .catch(() => active && setStatus('missing'));
    return () => {
      active = false;
    };
  }, [slug]);

  if (status === 'loading') {
    return (
      <div className="page page--course">
        <div className="boot boot--inline" role="status">
          <span className="boot__line" />
          <p className="eyebrow">LOADING COURSE</p>
        </div>
      </div>
    );
  }

  if (status === 'missing' || !course) {
    return (
      <div className="page not-found">
        <PageMeta title="Course not found — Rahul Pawar School of Photography" />
        <div className="shell">
          <p className="eyebrow">404</p>
          <h1 className="display">THIS COURSE IS NOT PUBLISHED.</h1>
          <p className="lead">It may have been renamed or removed. See all current courses instead.</p>
          <Link to="/#courses" className="btn btn--accent">
            VIEW ALL COURSES
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page page--course">
      <PageMeta
        title={`${course.title} — Rahul Pawar School of Photography`}
        description={course.description}
        image={course.image}
      />

      <section className="course-hero">
        <div className="course-hero__media">
          <img src={course.image || assets.image.lens} alt={`${course.title} at Rahul Pawar School of Photography`} />
          <span className="course-hero__shade" aria-hidden="true" />
        </div>
        <div className="shell course-hero__content">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link to="/#courses">Courses</Link>
            <span aria-hidden="true">/</span>
            <span>{course.title}</span>
          </nav>
          <p className="eyebrow">
            COURSE {course.number} · {course.category}
          </p>
          <h1 className="display course-hero__title">{course.title}</h1>
          <p className="lead">{course.tagline || course.description}</p>
          <div className="course-hero__actions">
            <Link to={`/admissions?course=${course.slug}`} className="btn btn--accent">
              APPLY FOR THIS COURSE
            </Link>
            <a
              className="btn btn--ghost"
              href={waLink(courseEnquiryMessage(course.title))}
              target="_blank"
              rel="noopener noreferrer"
            >
              ASK A QUESTION
            </a>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell course-layout">
          <div className="course-main">
            <Reveal>
              <p className="eyebrow">OVERVIEW</p>
              <h2 className="display display--sm">ABOUT THE COURSE</h2>
              <p className="body-copy lead">{course.overview || course.description}</p>
              <p className="fine-print">
                This is a course overview, not a final syllabus. The academy confirms the schedule, fees and batch
                details directly.
              </p>
            </Reveal>

            {course.covers.length > 0 && (
              <Reveal className="course-block">
                <h3 className="display display--xs">WHAT THE COURSE COVERS</h3>
                <ol className="course-list">
                  {course.covers.map((item, index) => (
                    <li key={item}>
                      <span>{String(index + 1).padStart(2, '0')}</span>
                      {item}
                    </li>
                  ))}
                </ol>
              </Reveal>
            )}

            {course.skills.length > 0 && (
              <Reveal className="course-block course-block--split">
                <div>
                  <h3 className="display display--xs">SKILLS YOU CAN DEVELOP</h3>
                  <ul className="course-ticks">
                    {course.skills.map((skill) => (
                      <li key={skill}>{skill}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="display display--xs">WHO IT IS FOR</h3>
                  <ul className="course-ticks">
                    {course.audience.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            )}

            <Reveal className="course-block">
              <h3 className="display display--xs">PRACTICAL LEARNING</h3>
              <p className="body-copy">{course.practical}</p>
            </Reveal>
          </div>

          <aside className="course-side">
            <div className="course-side__card">
              <p className="eyebrow">ADMISSION</p>
              <h2 className="display display--xs">{content.admissions.open ? 'START YOUR APPLICATION' : 'ENQUIRIES PAUSED'}</h2>
              <p className="body-copy">
                {content.admissions.open
                  ? 'Your course will be selected automatically when you apply. The academy team will contact you with the next steps.'
                  : content.admissions.closedMessage}
              </p>
              {content.admissions.open ? (
                <Link to={`/admissions?course=${course.slug}`} className="btn btn--accent btn--block">
                  APPLY FOR THIS COURSE
                </Link>
              ) : (
                <a className="btn btn--accent btn--block" href={`tel:${content.contact.phone}`}>
                  CALL {content.contact.phoneDisplay}
                </a>
              )}
              <dl className="course-facts">
                <div>
                  <dt>Category</dt>
                  <dd>{course.category}</dd>
                </div>
                <div>
                  <dt>Fees &amp; duration</dt>
                  <dd>Confirmed by the academy</dd>
                </div>
                <div>
                  <dt>Location</dt>
                  <dd>Chinchwad, Pune</dd>
                </div>
              </dl>
            </div>
          </aside>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section section--related">
          <div className="shell">
            <div className="section-head">
              <Reveal>
                <p className="eyebrow">KEEP EXPLORING</p>
                <h2 className="display display--sm">RELATED COURSES</h2>
              </Reveal>
            </div>
            <div className="related-grid">
              {related.map((item) => (
                <Link key={item.id} to={`/courses/${item.slug}`} className="related-card">
                  <img src={item.image} alt={item.title} loading="lazy" />
                  <span className="related-card__number">{item.number}</span>
                  <h3>{item.title}</h3>
                  <p>{item.category}</p>
                  <Arrow />
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
