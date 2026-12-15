import { useEffect, useRef, useState } from 'react';
import { animate, useInView, useReducedMotion } from 'motion/react';

/** Counts from zero to `to` when first seen, after the intro has lifted. */
export default function CountUp({ to, suffix = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const reduced = useReducedMotion();
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView || reduced) return undefined;
    let controls;
    const start = () => {
      if (controls || document.body.classList.contains('cp-intro-open')) return;
      controls = animate(0, to, {
        duration: 1.8,
        delay: 0.6,
        ease: [0.22, 1, 0.36, 1],
        onUpdate: (v) => setValue(Math.round(v)),
      });
    };
    const observer = new MutationObserver(start);
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    start();
    return () => {
      observer.disconnect();
      controls?.stop();
    };
  }, [inView, reduced, to]);

  return (
    <span ref={ref}>
      <span aria-hidden="true">{reduced ? to : value}{suffix}</span>
      <span className="cp-sr-count">{to}{suffix}</span>
    </span>
  );
}
