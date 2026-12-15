import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

/** Pop-up YouTube player. Pass the video to open it, or null to keep it closed. */
export default function VideoModal({ video, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!video) return undefined;
    ref.current.showModal();
    document.body.classList.add('cp-modal-open');
    return () => document.body.classList.remove('cp-modal-open');
  }, [video]);

  if (!video) return null;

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
          <button type="button" className="cp-video-modal__close" onClick={onClose} aria-label="Close video">
            &times;
          </button>
        </div>
        <div className="cp-video-modal__frame">
          <iframe
            src={`https://www.youtube.com/embed/${video.ytId}?autoplay=1&rel=0`}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
          />
        </div>
      </div>
    </dialog>,
    document.body,
  );
}
