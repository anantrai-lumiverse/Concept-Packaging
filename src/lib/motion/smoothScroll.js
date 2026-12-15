const EASING = 0.12;

/** True if the wheel is over something that scrolls on its own. */
function insideScroller(node) {
  for (let el = node; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
    if (el.scrollHeight > el.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(el).overflowY)) return true;
  }
  return false;
}

/**
 * Eases mouse-wheel scrolling. Touch, keyboard and scrollbar stay native.
 * Returns { stop, destroy }.
 */
export function createSmoothScroll() {
  let frame = 0;
  let target = 0;
  let current = 0;

  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };

  const step = () => {
    // Something else moved the page (keyboard, scrollbar, anchor link): let it win.
    if (Math.abs(window.scrollY - current) > 3) {
      frame = 0;
      return;
    }
    current += (target - current) * EASING;
    if (Math.abs(target - current) < 1) current = target;
    window.scrollTo({ top: current, behavior: 'instant' });
    frame = current === target ? 0 : requestAnimationFrame(step);
  };

  const onWheel = (e) => {
    if (e.defaultPrevented || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    if (/cp-(drawer|intro|modal)-open/.test(document.body.className) || insideScroller(e.target)) return;

    e.preventDefault();
    if (!frame) {
      current = window.scrollY;
      target = current;
    }
    const delta = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    target = Math.min(max, Math.max(0, target + delta));
    if (!frame) frame = requestAnimationFrame(step);
  };

  const enabled =
    window.matchMedia('(pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (enabled) {
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('mousedown', stop);
    window.addEventListener('keydown', stop);
  }

  return {
    stop,
    destroy() {
      stop();
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('mousedown', stop);
      window.removeEventListener('keydown', stop);
    },
  };
}
