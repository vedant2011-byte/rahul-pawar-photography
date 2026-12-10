import { Link } from 'react-router-dom';
import { useSite } from '../context/SiteContext';
import { assets } from '../lib/assets';
import { courseEnquiryMessage, waLink } from '../lib/format';
import { ReplayIntroButton } from './Common';

const explore = [
  { label: 'About Academy', to: '/#about' },
  { label: 'Courses', to: '/#courses' },
  { label: 'Student Work', to: '/#work' },
  { label: 'Learning Experience', to: '/#learning' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'FAQ', to: '/#faq' },
];

export default function Footer() {
  const { content, courses } = useSite();
  const socials = [
    { label: 'Instagram', href: content.social.instagram },
    { label: 'YouTube', href: content.social.youtube },
    { label: 'Facebook', href: content.social.facebook },
  ].filter((social) => social.href);

  return (
    <footer className="footer">
      <div className="footer__top">
        <div className="footer__brand">
          <img className="footer__logo" src={assets.brand.logoLight} alt="फोटोवाला" width={700} height={230} />
          <p className="footer__marthi">{content.brand.name}</p>
          <p className="footer__name">{content.brand.fullName}</p>
          <p className="footer__desc">{content.brand.description}</p>
          <ReplayIntroButton className="footer__replay" />
        </div>

        <div className="footer__columns">
          <div className="footer__col">
            <h3>Explore</h3>
            {explore.map((item) => (
              <Link key={item.label} to={item.to}>
                {item.label}
              </Link>
            ))}
          </div>
          <div className="footer__col">
            <h3>Courses</h3>
            {courses.slice(0, 7).map((course) => (
              <Link key={course.slug} to={`/courses/${course.slug}`}>
                {course.title}
              </Link>
            ))}
          </div>
          <div className="footer__col footer__col--contact">
            <h3>Visit</h3>
            <address>{content.contact.address}</address>
            <a href={`tel:${content.contact.phone}`}>{content.contact.phoneDisplay}</a>
            {content.contact.email && <a href={`mailto:${content.contact.email}`}>{content.contact.email}</a>}
            {content.contact.hours && <p>{content.contact.hours}</p>}
            <a
              className="footer__wa"
              href={waLink(courseEnquiryMessage())}
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp the academy
            </a>
          </div>
        </div>
      </div>

      <div className="footer__bottom">
        <p>
          © {new Date().getFullYear()} {content.brand.fullName}. All rights reserved.
        </p>
        <div className="footer__legal">
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms &amp; Conditions</Link>
          {socials.map((social) => (
            <a key={social.label} href={social.href} target="_blank" rel="noopener noreferrer">
              {social.label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
