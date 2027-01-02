import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { getVideoHref, getVideoKey } from '../data/videos';

/**
 * Pop-up video player supporting both YouTube embeds (`ytId`) and
 * optimized local MP4 fast-start streams (`localSrc`).
 * Pass a video object to open it, or null to keep it closed.
 */
export default function VideoModal({ video, onClose }) {
  const ref = useRef(null);
  const [buffering, setBuffering] = useState(false);

  useEffect(() => {
    if (!video) return undefined;
    setBuffering(Boolean(!video.ytId && video.localSrc));
    ref.current.showModal();
    document.body.classList.add('cp-modal-open');
    return () => document.body.classList.remove('cp-modal-open');
  }, [video]);

  if (!video) return null;

  const ytHref = getVideoHref(video);

  return createPortal(
    <dialog
      ref={ref}
      className="cp-video-modal"
      aria-label={video.title}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      <div className="cp-video-modal__box">
        <div className="cp-video-modal__head">
          <strong>{video.title}</strong>
          <div className="cp-video-modal__head-actions">
            {ytHref && (
              <a
                className="cp-video-modal__yt-link"
                href={ytHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                YouTube &rarr;
              </a>
            )}
            <button type="button" className="cp-video-modal__close" onClick={onClose} aria-label="Close video">
              &times;
            </button>
          </div>
        </div>
        <div className="cp-video-modal__frame">
          {video.ytId ? (
            <iframe
              key={getVideoKey(video)}
              src={`https://www.youtube.com/embed/${video.ytId}?autoplay=1&rel=0`}
              title={video.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
            />
          ) : (
            <>
              <video
                key={getVideoKey(video)}
                className="cp-video-modal__video"
                src={video.localSrc}
                poster={video.poster}
                preload="metadata"
                controls
                autoPlay
                playsInline
                onCanPlay={() => setBuffering(false)}
                onPlaying={() => setBuffering(false)}
                onWaiting={() => setBuffering(true)}
              />
              {buffering && (
                <span className="cp-video-modal__loading" role="status" aria-live="polite">
                  <span className="cp-video-modal__spinner" aria-hidden="true" />
                  Loading fast-start stream&hellip;
                </span>
              )}
            </>
          )}
        </div>
      </div>
    </dialog>,
    document.body,
  );
}
