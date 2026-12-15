import { useEffect, useRef, useState } from 'react';
import CursorBadge from './CursorBadge';
import CursorBox from './CursorBox';
import CursorPacks from './CursorPacks';
import { createCursorState } from '../lib/cursor/cursorState';
import './CustomCursor.css';

const ENABLE_QUERY = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

// Pixels the box trails the pointer by before it counts as moving fast.
const FAST_AT = 30;

function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    media.addEventListener('change', update);
    update();
    return () => media.removeEventListener('change', update);
  }, [query]);
  return matches;
}

function Cursor() {
  const rootRef = useRef(null);
  const boxRef = useRef(null);
  const tiltRef = useRef(null);
  const trailRef = useRef(null);
  const pressRef = useRef(null);
  const burstRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    const box = boxRef.current;
    const tilt = tiltRef.current;
    const trail = trailRef.current;
    const html = document.documentElement;
    const setState = createCursorState(root);
    const pointer = { x: 0, y: 0 };
    const eased = { x: 0, y: 0, angle: 0 };
    let frame = 0;
    let seen = false;

    // The box is centred on the pointer and follows it closely.
    const tick = () => {
      const dx = pointer.x - eased.x;
      const dy = pointer.y - eased.y;
      eased.x += dx * 0.6;
      eased.y += dy * 0.6;
      eased.angle += (Math.max(-18, Math.min(18, dx * 0.8)) - eased.angle) * 0.18;
      box.style.transform = `translate3d(${eased.x}px, ${eased.y}px, 0)`;
      tilt.style.transform = `rotate(${eased.angle}deg)`;
      const fast = Math.hypot(dx, dy) > FAST_AT;
      root.classList.toggle('is-fast', fast);
      if (fast) trail.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
      const settled = Math.abs(dx) < 0.1 && Math.abs(dy) < 0.1 && Math.abs(eased.angle) < 0.1;
      frame = settled ? 0 : requestAnimationFrame(tick);
    };

    const hide = () => root.classList.remove('is-visible');

    const disable = () => {
      seen = false;
      hide();
      html.classList.remove('cp-cursor-on');
    };

    const onMove = (e) => {
      if (e.pointerType !== 'mouse') return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      root.style.setProperty('--x', `${pointer.x}px`);
      root.style.setProperty('--y', `${pointer.y}px`);
      if (!seen) {
        seen = true;
        eased.x = pointer.x;
        eased.y = pointer.y;
        html.classList.add('cp-cursor-on');
        setState(e.target);
      }
      root.classList.add('is-visible');
      if (!frame) frame = requestAnimationFrame(tick);
    };

    // Also fires when the page scrolls or changes route under a still mouse.
    const onOver = (e) => {
      if (e.pointerType === 'mouse') setState(e.target);
    };

    const onDown = (e) => {
      if (e.pointerType !== 'mouse') {
        disable(); // touch or pen on a hybrid device
        return;
      }
      // Web Animations restart cleanly on quick repeat clicks.
      pressRef.current.animate(
        [
          { transform: 'none' },
          { transform: 'translateY(3px) scale(1.2, 0.7)', offset: 0.3 },
          { transform: 'translateY(-4px) scale(0.92, 1.14)', offset: 0.65 },
          { transform: 'none' },
        ],
        { duration: 340, easing: 'ease-out' },
      );
      const at = `translate(${e.clientX}px, ${e.clientY}px)`;
      burstRef.current.animate(
        [
          { opacity: 1, transform: `${at} scale(0.3) rotate(0deg)` },
          { opacity: 0, transform: `${at} scale(1.25) rotate(25deg)` },
        ],
        { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      );
    };

    const onOut = (e) => {
      if (!e.relatedTarget) hide(); // left the window, or entered an embed
    };

    const options = { passive: true, capture: true };
    document.addEventListener('pointermove', onMove, options);
    document.addEventListener('pointerover', onOver, options);
    document.addEventListener('pointerdown', onDown, options);
    document.addEventListener('pointerout', onOut, options);
    window.addEventListener('blur', hide);

    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('pointermove', onMove, options);
      document.removeEventListener('pointerover', onOver, options);
      document.removeEventListener('pointerdown', onDown, options);
      document.removeEventListener('pointerout', onOut, options);
      window.removeEventListener('blur', hide);
      html.classList.remove('cp-cursor-on');
    };
  }, []);

  return (
    <div ref={rootRef} className="cp-cursor" aria-hidden="true" data-state="default" data-pack="box">
      <div ref={boxRef} className="cp-cursor__follow">
        <span ref={trailRef} className="cp-cursor__trail" />
        <div ref={tiltRef} className="cp-cursor__tilt">
          <div className="cp-cursor__scale">
            <div ref={pressRef}>
              <div className="cp-cursor__idle">
                <CursorBox />
                <CursorPacks />
              </div>
            </div>
          </div>
          <span className="cp-cursor__spark cp-cursor__spark--a" />
          <span className="cp-cursor__spark cp-cursor__spark--b" />
          <CursorBadge />
        </div>
      </div>
      <span ref={burstRef} className="cp-cursor__burst" />
    </div>
  );
}

/**
 * Cardboard-box cursor, mounted once at the app root. Renders nothing on touch
 * devices or with reduced motion.
 */
export default function CustomCursor() {
  return useMediaQuery(ENABLE_QUERY) ? <Cursor /> : null;
}
