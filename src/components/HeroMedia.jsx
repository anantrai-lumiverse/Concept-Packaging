import { useLocation } from 'react-router-dom';

/**
 * Banner videos, one per page address (without the last "/").
 * Put the file in public/assets/media/ and add it here, for example:
 *   '/products/carton-sealers': '/assets/media/carton-sealers.mp4',
 * Pages without an entry show a placeholder.
 */
const HERO_VIDEOS = {};

export default function HeroMedia({ ratioClass = 'cp-media--16x9', label }) {
  const src = HERO_VIDEOS[useLocation().pathname.replace(/\/$/, '')];

  return (
    <div className={`cp-media ${ratioClass} cp-hero-video`}>
      {src ? (
        <video src={src} controls autoPlay muted loop playsInline preload="metadata" aria-label={label} />
      ) : (
        <div className="cp-hero-video__empty">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M8 5v14l11-7z" />
          </svg>
          <span>Video coming soon</span>
        </div>
      )}
    </div>
  );
}
