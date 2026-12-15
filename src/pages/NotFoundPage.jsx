import { useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  useEffect(() => {
    document.title = 'Page Not Found | Concept Packaging International Pvt. Ltd.';
  }, []);

  return (
    <section className="cp-section">
      <div className="cp-container cp-stack-md" style={{ maxWidth: 720 }}>
        <span className="cp-eyebrow">404</span>
        <h1>Page not found.</h1>
        <p className="cp-lede">The requested page could not be located on the Concept Packaging website.</p>
        <div className="cp-btn-row">
          <Link className="cp-btn cp-btn--primary" to="/">Back to Home</Link>
          <Link className="cp-btn cp-btn--secondary" to="/products/">Browse Machines</Link>
        </div>
      </div>
    </section>
  );
}
