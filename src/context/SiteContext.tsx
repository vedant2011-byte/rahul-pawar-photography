import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { api } from '../lib/api';
import { defaultContent } from '../../shared/defaults';
import type { SiteContent, Course, GalleryItem } from '../../shared/types';

type SiteState = {
  content: SiteContent;
  courses: Course[];
  gallery: GalleryItem[];
  loading: boolean;
  error: string;
  refresh: () => Promise<void>;
};

const SiteContext = createContext<SiteState | null>(null);

export function SiteProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<SiteContent>(defaultContent);
  const [courses, setCourses] = useState<Course[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const [contentResult, courseResult, galleryResult] = await Promise.all([
        api.content(),
        api.courses(),
        api.gallery(),
      ]);
      setContent(contentResult.content);
      setCourses(courseResult.courses);
      setGallery(galleryResult.items);
      setError('');
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'The website content could not load.');
      setContent(defaultContent);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <SiteContext.Provider value={{ content, courses, gallery, loading, error, refresh: load }}>
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  const value = useContext(SiteContext);
  if (!value) throw new Error('useSite must be used inside SiteProvider');
  return value;
}
