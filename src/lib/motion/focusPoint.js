/**
 * After a link is followed, takes the visitor to the right place:
 * the form on the quote page, the #section for anchor links, otherwise the page.
 * Returns a cleanup function.
 */
export function focusAfterNavigation({ pathname, hash, first }) {
  const isQuote = pathname.startsWith('/request-a-quote');
  if (first && !isQuote && !hash) return undefined;

  const selector = isQuote ? '#quote-form' : hash || '#main-content';
  let timer = 0;
  let tries = 0;

  // Pages load on demand, so wait for the target to appear.
  const run = () => {
    const target = document.getElementById(selector.slice(1));
    if (!target) {
      if (tries++ < 30) timer = setTimeout(run, 100);
      return;
    }

    if (isQuote) {
      const field = target.querySelector('input[name="fullName"]');
      target.scrollIntoView({ behavior: 'smooth' });
      // On touch screens focusing would open the keyboard over the page.
      if (field && window.matchMedia('(pointer: fine)').matches) field.focus({ preventScroll: true });
    } else {
      if (hash) {
        target.scrollIntoView({ behavior: 'smooth' });
        target.tabIndex = -1;
      }
      target.focus({ preventScroll: true });
    }

    if (isQuote || hash) {
      target.classList.remove('cp-focus-point');
      void target.offsetWidth; // restart the highlight
      target.classList.add('cp-focus-point');
    }
  };

  // On the quote page, wait for the page to settle so the glide to the form is seen.
  timer = setTimeout(run, isQuote ? 700 : 120);
  return () => clearTimeout(timer);
}
