import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import type { GalleryItem } from '../../shared/types';

type Props = {
  items: GalleryItem[];
  index: number;
  onIndex: (index: number) => void;
  onClose: () => void;
};

export default function Lightbox({ items, index, onIndex, onClose }: Props) {
  const current = items[index];
  const reduce = useReducedMotion();
  const touchStart = useRef<number | null>(null);
  const [direction, setDirection] = useState(1);

  const go = useCallback(
    (step: number) => {
      if (items.length === 0) return;
      setDirection(step);
      onIndex((index + step + items.length) % items.length);
    },
    [index, items.length, onIndex],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight') go(1);
      if (event.key === 'ArrowLeft') go(-1);
    };
    document.addEventListener('keydown', onKey);
    document.body.classList.add('is-locked');
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('is-locked');
    };
  }, [go, onClose]);

  if (!current) return null;

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={current.caption || 'Gallery item'}>
      <div className="lightbox__top">
        <span className="lightbox__category">{current.category}</span>
        <span className="lightbox__count">
          {String(index + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
        </span>
        <button type="button" className="lightbox__close" onClick={onClose} aria-label="Close gallery">
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth="1.2" />
          </svg>
        </button>
      </div>

      <div
        className="lightbox__stage"
        onClick={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
        onTouchStart={(event) => {
          touchStart.current = event.touches[0].clientX;
        }}
        onTouchEnd={(event) => {
          if (touchStart.current === null) return;
          const delta = event.changedTouches[0].clientX - touchStart.current;
          if (Math.abs(delta) > 55) go(delta < 0 ? 1 : -1);
          touchStart.current = null;
        }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={current.id}
            className="lightbox__media"
            initial={reduce ? undefined : { opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduce ? undefined : { opacity: 0, scale: 0.995 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            {current.type === 'video' ? (
              <video
                src={current.src}
                poster={current.poster || undefined}
                controls
                autoPlay
                playsInline
                className="lightbox__video"
              />
            ) : (
              <img src={current.src} alt={current.caption || 'Academy work'} className="lightbox__image" />
            )}
          </motion.div>
        </AnimatePresence>

        {items.length > 1 && (
          <>
            <button type="button" className="lightbox__nav lightbox__nav--prev" onClick={() => go(-1)} aria-label="Previous item">
              <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
                <path d="M15 4l-8 8 8 8" fill="none" stroke="currentColor" strokeWidth="1.1" />
              </svg>
            </button>
            <button type="button" className="lightbox__nav lightbox__nav--next" onClick={() => go(1)} aria-label="Next item">
              <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
                <path d="M9 4l8 8-8 8" fill="none" stroke="currentColor" strokeWidth="1.1" />
              </svg>
            </button>
          </>
        )}
      </div>

      <div className="lightbox__bottom">
        <p className="lightbox__caption">{current.caption}</p>
        <span className="lightbox__hint">Arrow keys to navigate · Esc to close</span>
      </div>
      <span className="sr-only" aria-live="polite">
        {`Item ${index + 1} of ${items.length}`}
      </span>
    </div>
  );
}
