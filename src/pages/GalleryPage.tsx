import { Link } from 'react-router-dom';
import { useSite } from '../context/SiteContext';
import GalleryGrid from '../components/GalleryGrid';
import { PageMeta, Reveal } from '../components/Common';
import { courseEnquiryMessage, waLink } from '../lib/format';

export default function GalleryPage() {
  const { gallery, content } = useSite();
  return (
    <div className="page page--gallery">
      <PageMeta
        title="Gallery & Student Work — Rahul Pawar School of Photography, Chinchwad"
        description="Photography, cinematography and student work from Rahul Pawar School of Photography in Chinchwad, Pune."
        image={gallery[0]?.src}
      />
      <section className="page-hero">
        <div className="shell">
          <Reveal>
            <p className="eyebrow">STUDENT WORK · GALLERY</p>
            <h1 className="display page-hero__title">{content.gallerySection.heading}</h1>
            <p className="lead">{content.gallerySection.intro}</p>
          </Reveal>
          <div className="page-hero__meta">
            <span>{gallery.length} published works</span>
            <Link to="/admissions" className="text-link text-link--accent">
              Apply to study at the academy
            </Link>
          </div>
        </div>
      </section>

      <section className="section section--gallery">
        <div className="shell">
          <GalleryGrid items={gallery} />
          <div className="gallery__cta">
            <p>New work is published as it is completed and approved by the academy.</p>
            <div>
              <a
                className="btn btn--line"
                href={waLink(courseEnquiryMessage())}
                target="_blank"
                rel="noopener noreferrer"
              >
                ASK ABOUT THE COURSES
              </a>
              <Link to="/admissions" className="btn btn--accent">
                APPLY FOR ADMISSION
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
