import { useSite } from '../context/SiteContext';
import { PageMeta, Reveal } from '../components/Common';

export default function Legal({ kind }: { kind: 'privacy' | 'terms' }) {
  const { content } = useSite();
  const isPrivacy = kind === 'privacy';
  const paragraphs = isPrivacy ? content.legal.privacy : content.legal.terms;
  const title = isPrivacy ? 'Privacy Policy' : 'Terms & Conditions';

  return (
    <div className="page page--legal">
      <PageMeta
        title={`${title} — Rahul Pawar School of Photography`}
        description={`${title} for the Rahul Pawar School of Photography website, Chinchwad, Pune.`}
      />
      <section className="page-hero page-hero--compact">
        <div className="shell">
          <p className="eyebrow">ACADEMY INFORMATION</p>
          <h1 className="display page-hero__title">{title.toUpperCase()}</h1>
        </div>
      </section>
      <section className="section">
        <div className="shell prose">
          {paragraphs.map((paragraph, index) => (
            <Reveal key={paragraph} delay={index * 0.02}>
              <p>{paragraph}</p>
            </Reveal>
          ))}
          <p className="fine-print">
            Last updated: {new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}. For any
            correction, call {content.contact.phoneDisplay}.
          </p>
        </div>
      </section>
    </div>
  );
}
