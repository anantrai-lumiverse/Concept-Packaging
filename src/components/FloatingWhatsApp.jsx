import { SITE_CONFIG } from '../data/siteConfig';

export default function FloatingWhatsApp() {
  if (!SITE_CONFIG.integrations?.whatsapp?.enabled) return null;

  const waHref = `https://wa.me/${SITE_CONFIG.integrations.whatsapp.numberE164}?text=${encodeURIComponent(
    SITE_CONFIG.integrations.whatsapp.prefillText,
  )}`;

  return (
    <a
      href={waHref}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp us"
      className="cp-wa-float"
      style={{
        position: 'fixed',
        right: 20,
        bottom: 'max(20px, env(safe-area-inset-bottom))',
        zIndex: 60,
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        padding: '10px 16px',
        background: '#16A34A',
        color: '#FFFFFF',
        fontFamily: 'var(--cp-font-display)',
        fontWeight: 700,
        fontSize: 13,
        letterSpacing: '0.03em',
        textDecoration: 'none',
        borderRadius: 0,
        boxShadow: '0 6px 18px rgba(2, 43, 85, 0.22)',
        border: '1px solid #15803D',
      }}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.21 4.79 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.01c-.24.68-1.42 1.3-1.95 1.38-.5.07-1.13.1-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.37-.14-.19-1.18-1.57-1.18-3 0-1.43.75-2.13 1.01-2.42.27-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.82 2 .89 2.14.07.14.12.31.02.5-.1.19-.14.31-.29.48-.14.17-.3.38-.43.51-.14.14-.29.3-.13.59.17.29.74 1.22 1.59 1.98 1.09.97 2.01 1.27 2.3 1.41.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.14.48.22.55.34.07.12.07.69-.17 1.37z" />
      </svg>
      <span>WhatsApp us</span>
    </a>
  );
}
