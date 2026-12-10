import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { assets } from '../lib/assets';
import { useOpening } from '../context/OpeningContext';
import { waLink, courseEnquiryMessage } from '../lib/format';

/* --------------------------------- motion -------------------------------- */

export function Reveal({
  children,
  delay = 0,
  y = 26,
  className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.85, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/* ---------------------------------- meta --------------------------------- */

export function PageMeta({
  title,
  description,
  image,
}: {
  title: string;
  description?: string;
  image?: string;
}) {
  useEffect(() => {
    document.title = title;
    const set = (selector: string, attribute: string, value: string) => {
      const element = document.head.querySelector(selector);
      if (element) element.setAttribute(attribute, value);
    };
    if (description) {
      set('meta[name="description"]', 'content', description);
      set('meta[property="og:description"]', 'content', description);
      set('meta[name="twitter:description"]', 'content', description);
    }
    set('meta[property="og:title"]', 'content', title);
    set('meta[name="twitter:title"]', 'content', title);
    set('link[rel="canonical"]', 'href', `${window.location.origin}${window.location.pathname}`);
    if (image) {
      set('meta[property="og:image"]', 'content', `${window.location.origin}${image}`);
      set('meta[name="twitter:image"]', 'content', `${window.location.origin}${image}`);
    }
  }, [title, description, image]);
  return null;
}

/* ------------------------------- navigation ------------------------------ */

export function ScrollManager() {
  const location = useLocation();
  useEffect(() => {
    if (location.hash) {
      const scroll = () => document.querySelector(location.hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      const timer = window.setTimeout(scroll, 80);
      return () => window.clearTimeout(timer);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
    return undefined;
  }, [location.pathname, location.hash, location.key]);
  return null;
}

export function ScrollProgress() {
  const bar = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    let raf = 0;
    const paint = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${ratio})`;
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);
  return <div className="scroll-progress" ref={bar} aria-hidden="true" />;
}

export function BackToTop() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 900);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <button
      type="button"
      className={`to-top ${visible ? 'is-visible' : ''}`}
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Back to top"
    >
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
        <path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    </button>
  );
}

export function WhatsAppFab() {
  return (
    <a
      className="wa-fab"
      href={waLink(courseEnquiryMessage())}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Enquire on WhatsApp"
    >
      <svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true" fill="currentColor">
        <path d="M12.04 2c-5.46 0-9.9 4.44-9.9 9.9 0 1.75.46 3.45 1.32 4.95L2 22l5.3-1.39c1.45.79 3.08 1.2 4.74 1.2 5.46 0 9.9-4.44 9.9-9.9S17.5 2 12.04 2Zm0 18.02c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.13.82.84-3.05-.2-.31a8.1 8.1 0 0 1-1.24-4.25c0-4.49 3.65-8.14 8.14-8.14 4.48 0 8.13 3.65 8.13 8.14 0 4.49-3.65 8.12-8.04 8.12Zm4.47-6.09c-.24-.12-1.45-.71-1.67-.79-.22-.08-.39-.12-.55.12-.16.25-.63.8-.77.96-.14.16-.28.18-.52.06-.24-.12-1.03-.38-1.96-1.21-.72-.64-1.21-1.44-1.35-1.68-.14-.25-.02-.38.1-.5.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.55-1.33-.75-1.81-.2-.48-.4-.41-.55-.42h-.47c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2s.86 2.32.98 2.48c.12.16 1.7 2.6 4.12 3.55 2.02.8 2.43.64 2.87.6.44-.04 1.42-.58 1.62-1.14.2-.56.2-1.04.14-1.14-.06-.1-.22-.16-.46-.28Z" />
      </svg>
    </a>
  );
}

export function CustomCursor() {
  const dot = useRef<HTMLDivElement | null>(null);
  const ring = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState('');
  const [active, setActive] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduce) return;
    setEnabled(true);
    document.body.classList.add('has-custom-cursor');

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let raf = 0;

    const move = (event: MouseEvent) => {
      mouseX = event.clientX;
      mouseY = event.clientY;
      if (dot.current) dot.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
    };
    const tick = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      if (ring.current) ring.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      raf = window.requestAnimationFrame(tick);
    };
    const over = (event: MouseEvent) => {
      const target = (event.target as HTMLElement | null)?.closest?.('[data-cursor]') as HTMLElement | null;
      setActive(Boolean(target));
      setLabel(target?.dataset.cursor || '');
    };

    window.addEventListener('mousemove', move, { passive: true });
    document.addEventListener('mouseover', over, { passive: true });
    raf = window.requestAnimationFrame(tick);
    return () => {
      document.body.classList.remove('has-custom-cursor');
      window.removeEventListener('mousemove', move);
      document.removeEventListener('mouseover', over);
      window.cancelAnimationFrame(raf);
    };
  }, []);

  if (!enabled) return null;
  return (
    <>
      <div className={`cursor-dot ${active ? 'is-hidden' : ''}`} ref={dot} aria-hidden="true" />
      <div className={`cursor-ring ${active ? 'is-active' : ''}`} ref={ring} aria-hidden="true">
        <span>{label}</span>
      </div>
    </>
  );
}

/* --------------------------------- brand --------------------------------- */

export function Logo({ size = 'md' }: { size?: 'md' | 'lg' }) {
  return (
    <span className={`logo logo--${size}`}>
      <img src={assets.brand.logoLight} alt="फोटोवाला" className="logo__mark" />
      <span className="logo__text">
        <span>RAHUL PAWAR</span>
        <span>SCHOOL OF PHOTOGRAPHY</span>
      </span>
    </span>
  );
}

export function Arrow({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 16" width="28" height="14" aria-hidden="true" className={`arrow ${className}`}>
      <path d="M0 8h29M22 1l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export function BootScreen() {
  return (
    <div className="boot" role="status" aria-live="polite">
      <img src={assets.brand.logoLight} alt="फोटोवाला" width={320} height={105} />
      <span className="boot__line" />
    </div>
  );
}

/* ------------------------------ intro replay ----------------------------- */

export function ReplayIntroButton({ className = '' }: { className?: string }) {
  const { replay } = useOpening();
  return (
    <button type="button" className={`replay ${className}`} onClick={replay}>
      <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
        <path d="M4 12a8 8 0 1 1 2.6 5.9M4 20v-5h5" fill="none" stroke="currentColor" strokeWidth="1.4" />
      </svg>
      Replay introduction
    </button>
  );
}
