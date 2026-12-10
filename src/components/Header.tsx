import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useSite } from '../context/SiteContext';
import { Logo } from './Common';

const links = [
  { label: 'Home', to: '/' },
  { label: 'About Academy', to: '/#about' },
  { label: 'Courses', to: '/#courses' },
  { label: 'Student Work', to: '/#work' },
  { label: 'Learning Experience', to: '/#learning' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'FAQ', to: '/#faq' },
  { label: 'Contact', to: '/#contact' },
];

export default function Header() {
  const { content } = useSite();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    document.body.classList.toggle('is-locked', open);
    return () => document.body.classList.remove('is-locked');
  }, [open]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const isActive = (to: string) => {
    if (to === '/') return location.pathname === '/' && !location.hash;
    const [path, hash] = to.split('#');
    if (hash) return location.pathname === (path || '/') && location.hash === `#${hash}`;
    return location.pathname.startsWith(to);
  };

  return (
    <>
      <header className={`header ${scrolled || open ? 'is-scrolled' : ''}`}>
        <div className="header__inner">
          <Link to="/" className="header__brand" aria-label="फोटोवाला — Rahul Pawar School of Photography, home">
            <Logo />
          </Link>

          <nav className="header__nav" aria-label="Main navigation">
            {links.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                className={`header__link ${isActive(link.to) ? 'is-active' : ''}`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="header__actions">
            <Link to="/admissions" className="btn btn--accent btn--sm header__cta">
              {content.admissions.open ? 'APPLY FOR ADMISSION' : 'ENQUIRE'}
            </Link>
            <button
              type="button"
              className={`burger ${open ? 'is-open' : ''}`}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((value) => !value)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="mobile-menu"
            initial={reduce ? undefined : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <div className="mobile-menu__inner">
              <p className="eyebrow">{content.brand.fullName}</p>
              <nav aria-label="Mobile navigation">
                {links.map((link, index) => (
                  <motion.div
                    key={link.label}
                    initial={reduce ? undefined : { opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 + index * 0.04, duration: 0.4 }}
                  >
                    <Link to={link.to} onClick={() => setOpen(false)} className="mobile-menu__link">
                      <span>{String(index + 1).padStart(2, '0')}</span>
                      {link.label}
                    </Link>
                  </motion.div>
                ))}
              </nav>
              <div className="mobile-menu__footer">
                <Link to="/admissions" onClick={() => setOpen(false)} className="btn btn--accent btn--block">
                  {content.admissions.open ? 'APPLY FOR ADMISSION' : 'ENQUIRE'}
                </Link>
                <a href={`tel:${content.contact.phone}`} className="mobile-menu__phone">
                  {content.contact.phoneDisplay}
                </a>
                <p>{content.contact.address}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
