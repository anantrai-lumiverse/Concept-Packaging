import { useEffect, useLayoutEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

const EASE = [0.76, 0, 0.24, 1];
const MIN_MS = 2000;
const MAX_MS = 4500;

/**
 * Opening title sequence, played once each time the site is loaded. It stays up
 * until the hero video can play, so the hero starts exactly as the curtain lifts.
 * While it is up, body.cp-intro-open holds the hero's entrance animations.
 */
export default function Intro() {
  const reduced = useReducedMotion();
  const [show, setShow] = useState(true);
  const visible = show && !reduced;

  useLayoutEffect(() => {
    if (!visible) return undefined;
    document.body.classList.add('cp-intro-open');
    return () => document.body.classList.remove('cp-intro-open');
  }, [visible]);

  useEffect(() => {
    if (!visible) return undefined;

    const video = document.querySelector('.cp-hero__video');
    video?.pause();

    let minDone = false;
    let ready = !video || video.readyState >= 3;
    const lift = () => setShow(false);
    const tryLift = () => minDone && ready && lift();
    const onReady = () => {
      ready = true;
      video.pause(); // autoplay may have restarted it
      tryLift();
    };

    video?.addEventListener('canplay', onReady);
    const min = setTimeout(() => {
      minDone = true;
      tryLift();
    }, MIN_MS);
    // A slow connection must not hold the page back.
    const max = setTimeout(lift, MAX_MS);
    window.addEventListener('keydown', lift);

    return () => {
      clearTimeout(min);
      clearTimeout(max);
      video?.removeEventListener('canplay', onReady);
      window.removeEventListener('keydown', lift);
      if (video) {
        video.currentTime = 0;
        video.play().catch(() => {});
      }
    };
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="cp-intro"
          aria-hidden="true"
          onClick={() => setShow(false)}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.8, ease: EASE }}
        >
          <motion.div
            className="cp-intro__stage"
            initial={{ scale: 1.08 }}
            animate={{ scale: 1 }}
            exit={{ opacity: 0, y: 60 }}
            transition={{ duration: 2.2, ease: 'easeOut' }}
          >
            <motion.img
              className="cp-intro__logo"
              src="/assets/brand/cp-logo-light.png"
              alt="" width="364" height="66"
              initial={{ clipPath: 'inset(0 100% 0 0)', opacity: 0 }}
              animate={{ clipPath: 'inset(0 0% 0 0)', opacity: 1 }}
              transition={{ duration: 1, delay: 0.15, ease: EASE }}
            />
            <motion.span
              className="cp-intro__line"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 1.1, delay: 0.5, ease: EASE }}
            />
            <motion.span
              className="cp-intro__tag"
              initial={{ opacity: 0, y: 14, letterSpacing: '0.5em' }}
              animate={{ opacity: 1, y: 0, letterSpacing: '0.22em' }}
              transition={{ duration: 0.9, delay: 0.8, ease: 'easeOut' }}
            >
              From carton to truck
            </motion.span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
