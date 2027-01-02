import { useLocation } from 'react-router-dom';

/**
 * Hero banner videos keyed by page path (without trailing "/").
 * Uses H.264 +faststart MP4 streams with WebP posters for instant first paint.
 * Pages without matching real footage keep the placeholder until provided.
 *
 * When a video is uploaded to YouTube later, you can swap the banner to a
 * lighter clip or YouTube preview as needed.
 */
const HERO_VIDEOS = {
  // Company overview
  '/company': {
    src: '/assets/videos/cobot-palletizer-1.mp4',
    poster: '/assets/videos/posters/cobot-palletizer-1.webp',
  },

  // Products (11 of 20 pages with verified matching landscape footage)
  '/products/carton-erectors': {
    src: '/assets/videos/hul-case-erector-haridwar.mp4',
    poster: '/assets/videos/posters/hul-case-erector-haridwar.webp',
  },
  '/products/carton-sealers': {
    src: '/assets/videos/ec705-aps-fully-random.mp4',
    poster: '/assets/videos/posters/ec705-aps-fully-random.webp',
  },
  '/products/shrink-wrapping': {
    src: '/assets/videos/l-sealer-saffola-5l.mp4',
    poster: '/assets/videos/posters/l-sealer-saffola-5l.webp',
  },
  '/products/stretch-wrappers': {
    src: '/assets/videos/pallet-stretch-wrapper.mp4',
    poster: '/assets/videos/posters/pallet-stretch-wrapper.webp',
  },
  '/products/palletizers': {
    src: '/assets/videos/cobot-palletizer-1.mp4',
    poster: '/assets/videos/posters/cobot-palletizer-1.webp',
  },
  '/products/complete-packaging-lines': {
    src: '/assets/videos/gptd40i-shortening-line.mp4',
    poster: '/assets/videos/posters/gptd40i-shortening-line.webp',
  },
  '/products/conveyor-systems': {
    src: '/assets/videos/factory-demo-1023-b.mp4',
    poster: '/assets/videos/posters/factory-demo-1023-b.webp',
  },
  '/products/telescopic-conveyors': {
    src: '/assets/videos/telescopic-britannia-tirunelveli.mp4',
    poster: '/assets/videos/posters/telescopic-britannia-tirunelveli.webp',
  },
  '/products/thermal-transfer-overprinters': {
    src: '/assets/videos/gtb100a-sato-printer.mp4',
    poster: '/assets/videos/posters/gtb100a-sato-printer.webp',
  },
  '/products/liquid-filling-systems': {
    src: '/assets/videos/liquid-filling-rotary-line.mp4',
    poster: '/assets/videos/posters/liquid-filling-rotary-line.webp',
  },
  '/products/auto-baggers': {
    src: '/assets/videos/gptd40i-shortening-line.mp4',
    poster: '/assets/videos/posters/gptd40i-shortening-line.webp',
  },

  // Industries (5 of 7 with matching landscape client/sector footage)
  '/industries/fmcg-consumer-goods': {
    src: '/assets/videos/hul-case-erector-haridwar.mp4',
    poster: '/assets/videos/posters/hul-case-erector-haridwar.webp',
  },
  '/industries/food-beverage': {
    src: '/assets/videos/telescopic-britannia-tirunelveli.mp4',
    poster: '/assets/videos/posters/telescopic-britannia-tirunelveli.webp',
  },
  '/industries/edible-oil-liquids': {
    src: '/assets/videos/liquid-filling-rotary-line.mp4',
    poster: '/assets/videos/posters/liquid-filling-rotary-line.webp',
  },
  '/industries/paints-chemicals': {
    src: '/assets/videos/cobot-palletizer-1.mp4',
    poster: '/assets/videos/posters/cobot-palletizer-1.webp',
  },
  '/industries/breweries-distilleries': {
    src: '/assets/videos/shrink-wrap-itc-juice.mp4',
    poster: '/assets/videos/posters/shrink-wrap-itc-juice.webp',
  },

  // Services (2 of 4 with real on-site footage)
  '/services/installation-commissioning': {
    src: '/assets/videos/ec705-kmf-taping-conveyor.mp4',
    poster: '/assets/videos/posters/ec705-kmf-taping-conveyor.webp',
  },
  '/services/operator-training': {
    src: '/assets/videos/ec703-nobel-hygiene-nashik.mp4',
    poster: '/assets/videos/posters/ec703-nobel-hygiene-nashik.webp',
  },
};

export default function HeroMedia({ ratioClass = 'cp-media--16x9', label }) {
  const entry = HERO_VIDEOS[useLocation().pathname.replace(/\/$/, '')];

  return (
    <div className={`cp-media ${ratioClass} cp-hero-video`}>
      {entry ? (
        <video
          key={entry.src}
          src={entry.src}
          poster={entry.poster}
          controls
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={label}
        />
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
