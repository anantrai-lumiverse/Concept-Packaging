import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import catalogue from '../data/catalogue.json';
import CtaBand from '../components/CtaBand';
import { YT_VIDEOS, getVideoHref, getVideoKey, getVideoThumb, isLocalVideo } from '../data/videos';
import VideoModal from '../components/VideoModal';

export default function VideosPage() {
  const [filter, setFilter] = useState('all');
  const [playing, setPlaying] = useState(null);

  useEffect(() => {
    document.title = 'Machine Demonstration Videos | Concept Packaging';
  }, []);

  // Bring the new results to the top.
  const chooseFilter = (id, e) => {
    setFilter(id);
    const section = e.currentTarget.closest('section');
    setTimeout(() => section.scrollIntoView({ behavior: 'smooth' }), 60);
  };

  const visibleVideos = YT_VIDEOS.filter((v) => filter === 'all' || v.cat === filter);

  return (
    <>
      <section className="cp-hero cp-hero--compact cp-surface-dark">
        <div className="cp-container cp-stack-lg">
          <nav className="cp-breadcrumb cp-breadcrumb--on-dark" aria-label="Breadcrumb">
            <ol className="cp-breadcrumb__list">
              <li className="cp-breadcrumb__item"><Link className="cp-breadcrumb__link" to="/">Home</Link></li>
              <li className="cp-breadcrumb__item"><span className="cp-breadcrumb__current" aria-current="page">Videos</span></li>
            </ol>
          </nav>
          <div className="cp-section-head">
            <span className="cp-eyebrow cp-eyebrow--on-dark">Video Library</span>
            <h1>Machines in operation.</h1>
            <p className="cp-lede cp-lede--on-dark">
              Click any machine demonstration below to play, or explore our official YouTube channel with 64 machine videos.
            </p>
            <p className="cp-video-note">
              Optimized for fast loading: preview clips are H.264 compressed with fast-start streaming and lazy-loaded thumbnails—no video data downloads until you press Play.
            </p>
          </div>
        </div>
      </section>

      <section className="cp-section cp-section--sunken" style={{ scrollMarginTop: 76 }}>
        <div className="cp-container cp-stack-lg">
          <div className="cp-filter-bar cp-filter-bar--sticky" role="group" aria-label="Filter videos by category">
            <button
              type="button"
              className="cp-filter-btn"
              aria-pressed={filter === 'all'}
              onClick={(e) => chooseFilter('all', e)}
            >
              All ({YT_VIDEOS.length})
            </button>
            {catalogue.categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className="cp-filter-btn"
                aria-pressed={filter === cat.id}
                onClick={(e) => chooseFilter(cat.id, e)}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {visibleVideos.length === 0 ? (
            <div className="cp-status cp-status--empty" role="status">
              <div className="cp-status__content">
                <span className="cp-status__title">More videos available on YouTube</span>
                <span>
                  Open our official YouTube channel to browse all 64 machine demonstrations across every packaging category.
                </span>
                <div style={{ marginTop: 8 }}>
                  <a
                    className="cp-btn cp-btn--primary"
                    href="https://www.youtube.com/@conceptpackaging9462/videos"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Open YouTube channel
                  </a>
                </div>
              </div>
            </div>
          ) : (
            <div className="cp-grid cp-grid--3">
              {visibleVideos.map((v) => {
                const catObj = catalogue.categories.find((c) => c.id === v.cat);
                const ytHref = getVideoHref(v);
                const local = isLocalVideo(v);
                return (
                  <article key={getVideoKey(v)} className="cp-card">
                    <div className="cp-media cp-media--16x9" style={{ position: 'relative', background: '#011D3B' }}>
                      <button
                        type="button"
                        onClick={() => setPlaying(v)}
                        aria-label={`Play video: ${v.title}`}
                        style={{
                          position: 'absolute',
                          inset: 0,
                          width: '100%',
                          height: '100%',
                          padding: 0,
                          border: 0,
                          background: 'transparent',
                          cursor: 'pointer',
                        }}
                      >
                        <img
                          className="cp-media__img"
                          src={getVideoThumb(v)}
                          alt={v.title}
                          loading="lazy"
                          decoding="async"
                          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                        />
                        {local && <span className="cp-video-chip">Fast preview</span>}
                        <span
                          aria-hidden="true"
                          style={{
                            position: 'absolute',
                            left: '50%',
                            top: '50%',
                            transform: 'translate(-50%, -50%)',
                            width: 56,
                            height: 56,
                            borderRadius: '50%',
                            background: 'rgba(2, 43, 85, 0.9)',
                            color: '#FFFFFF',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            border: '1px solid rgba(255,255,255,0.4)',
                          }}
                        >
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M8 5v14l11-7z" />
                          </svg>
                        </span>
                      </button>
                    </div>
                    <div className="cp-card__body">
                      <span className="cp-eyebrow">{catObj?.name}</span>
                      <h3>{v.title}</h3>
                      <p className="cp-card__desc">{v.summary}</p>
                      <div className={`cp-card__actions${ytHref ? '' : ' cp-video-actions--single'}`}>
                        <Link className="cp-btn cp-btn--secondary cp-video-action" to={`/products/${v.prod}/`}>Related machine</Link>
                        {ytHref ? (
                          <a className="cp-btn cp-btn--secondary cp-video-action" href={ytHref} target="_blank" rel="noopener noreferrer">
                            Watch on YouTube
                          </a>
                        ) : (
                          <button type="button" className="cp-btn cp-btn--primary cp-video-action" onClick={() => setPlaying(v)}>
                            Play demo
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <VideoModal video={playing} onClose={() => setPlaying(null)} />

      <CtaBand
        heading="Want to see a machine run your product?"
        copy="Send your product dimensions and target speed. We can share relevant trial footage or arrange a factory test."
        primaryTo="/request-a-quote/?source_page=videos"
      />
    </>
  );
}
