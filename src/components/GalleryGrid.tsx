import { useMemo, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import type { GalleryItem } from '../../shared/types';
import { GALLERY_CATEGORIES } from '../../shared/types';
import Lightbox from './Lightbox';

export default function GalleryGrid({
  items,
  showFilters = true,
  limit,
}: {
  items: GalleryItem[];
  showFilters?: boolean;
  limit?: number;
}) {
  const [category, setCategory] = useState('All');
  const [active, setActive] = useState<number | null>(null);

  const categories = useMemo(() => {
    const used = GALLERY_CATEGORIES.filter((name) => items.some((item) => item.category === name));
    return ['All', ...used];
  }, [items]);

  const filtered = useMemo(() => {
    const list = category === 'All' ? items : items.filter((item) => item.category === category);
    return typeof limit === 'number' ? list.slice(0, limit) : list;
  }, [category, items, limit]);

  return (
    <div className="gallery">
      {showFilters && categories.length > 1 && (
        <div className="filters" role="group" aria-label="Filter gallery by category">
          {categories.map((name) => (
            <button
              key={name}
              type="button"
              className={`filter ${category === name ? 'is-active' : ''}`}
              onClick={() => setCategory(name)}
              aria-pressed={category === name}
            >
              {name}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <p className="gallery__empty">
          No work has been published in this category yet. The academy adds new work as it is completed.
        </p>
      ) : (
        <div className="masonry" data-cursor="VIEW">
          {filtered.map((item, index) => (
            <button
              key={item.id}
              type="button"
              className={`masonry__item ${item.type === 'video' ? 'masonry__item--video' : ''}`}
              onClick={() => setActive(index)}
              aria-label={`Open ${item.caption || item.category}`}
            >
              <img
                src={item.type === 'video' ? item.poster || '/assets/videos/hero-poster.jpg' : item.src}
                alt={item.caption || `${item.category} work from the academy`}
                loading={index < 4 ? 'eager' : 'lazy'}
                decoding="async"
              />
              <span className="masonry__shade" />
              {item.type === 'video' && <span className="masonry__play" aria-hidden="true">PLAY</span>}
              <span className="masonry__caption">
                <span>{item.caption}</span>
                <span>{item.category}</span>
              </span>
            </button>
          ))}
        </div>
      )}

      <AnimatePresence>
        {active !== null && (
          <Lightbox
            items={filtered}
            index={active}
            onIndex={setActive}
            onClose={() => setActive(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
