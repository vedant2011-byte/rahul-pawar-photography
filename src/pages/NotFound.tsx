import { Link } from 'react-router-dom';
import { PageMeta } from '../components/Common';

export default function NotFound() {
  return (
    <div className="page not-found">
      <PageMeta title="Page not found — Rahul Pawar School of Photography" />
      <div className="shell">
        <p className="eyebrow">404</p>
        <h1 className="display">THIS FRAME DOES NOT EXIST.</h1>
        <p className="lead">The page may have moved. Return to the academy and continue exploring.</p>
        <div className="not-found__actions">
          <Link to="/" className="btn btn--accent">
            BACK TO HOMEPAGE
          </Link>
          <Link to="/gallery" className="btn btn--ghost">
            VIEW THE GALLERY
          </Link>
        </div>
      </div>
    </div>
  );
}
