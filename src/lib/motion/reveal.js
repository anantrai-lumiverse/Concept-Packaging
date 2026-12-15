const TARGETS = [
  ['main h1, main h2:not(.cp-skip-link)', 'heading'],
  ['main .cp-card .cp-media, main .cp-home-video__thumb, main .cp-srv-overlay-card__img, main .cp-hero__split .cp-media', 'image'],
];

/**
 * Reveals headings and photos as they scroll into view, including ones added
 * later by lazy pages or filters. Elements return to normal once revealed.
 * Returns a cleanup function.
 */
export function startReveals() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};

  const seen = new WeakSet();

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        observer.unobserve(target);
        target.classList.add('cp-reveal--in');
      });
    },
    { threshold: 0.15 },
  );

  const scan = () => {
    TARGETS.forEach(([selector, kind]) => {
      document.querySelectorAll(selector).forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        el.classList.add('cp-reveal', `cp-reveal--${kind}`);
        observer.observe(el);
      });
    });
  };

  // Once played, drop the classes so hover effects are not held back.
  const onEnd = (e) => {
    if (e.animationName.startsWith('cp-reveal-') && e.target.classList.contains('cp-reveal--in')) {
      e.target.classList.remove('cp-reveal', 'cp-reveal--in', 'cp-reveal--heading', 'cp-reveal--image');
    }
  };

  const mutations = new MutationObserver(scan);
  mutations.observe(document.body, { childList: true, subtree: true });
  document.addEventListener('animationend', onEnd);
  scan();

  return () => {
    observer.disconnect();
    mutations.disconnect();
    document.removeEventListener('animationend', onEnd);
    document.querySelectorAll('.cp-reveal').forEach((el) => el.classList.remove('cp-reveal', 'cp-reveal--in'));
  };
}
