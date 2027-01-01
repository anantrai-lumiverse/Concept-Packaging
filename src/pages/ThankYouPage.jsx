import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { SITE_CONFIG } from '../data/siteConfig';
import { readEnquirySummary } from '../lib/enquiry/submitEnquiry';

export default function ThankYouPage() {
  const [params] = useSearchParams();
  const refId = params.get('ref') || 'CP-RECEIVED';
  const summary = readEnquirySummary();
  const ccList =
    summary && summary.referenceId === refId && Array.isArray(summary.ccEmails)
      ? summary.ccEmails
      : [];

  useEffect(() => {
    document.title = 'Thank You | Concept Packaging International Pvt. Ltd.';
  }, []);

  const waHref = `https://wa.me/${SITE_CONFIG.integrations.whatsapp.numberE164}`;

  return (
    <section className="cp-section">
      <div className="cp-container cp-stack-md" style={{ maxWidth: 720 }}>
        <div className="cp-status cp-status--success" role="status">
          <div className="cp-status__content">
            <span className="cp-status__title">Enquiry Received ({refId})</span>
            <span>
              Thank you for contacting Concept Packaging International Pvt. Ltd. Your project details have been logged for our Mumbai engineering team.
            </span>
            {ccList.length > 0 && (
              <span style={{ display: 'block', marginTop: 6, fontSize: 13 }}>
                A copy has also been forwarded to: <strong>{ccList.join(', ')}</strong>.
              </span>
            )}
          </div>
        </div>
        <div className="cp-btn-row">
          <Link className="cp-btn cp-btn--primary" to="/">Return to Home</Link>
          <a className="cp-btn cp-btn--secondary" href={SITE_CONFIG.contact.phones[0].href}>
            Call {SITE_CONFIG.contact.phones[0].display}
          </a>
          <a className="cp-btn" href={waHref} target="_blank" rel="noopener noreferrer" style={{ background: '#16A34A', color: '#fff' }}>
            WhatsApp us
          </a>
        </div>
      </div>
    </section>
  );
}
