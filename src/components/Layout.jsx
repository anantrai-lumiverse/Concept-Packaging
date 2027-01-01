import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, useScroll, useSpring } from 'motion/react';
import Header from './Header';
import Footer from './Footer';
import FloatingWhatsApp from './FloatingWhatsApp';
import Intro from './Intro';
import { applySeo } from '../lib/seo/applySeo';
import { createSmoothScroll } from '../lib/motion/smoothScroll';
import { startReveals } from '../lib/motion/reveal';
import { focusAfterNavigation } from '../lib/motion/focusPoint';
import { rememberEntryPage } from '../lib/enquiry/navigationContext.js';

export default function Layout({ children }) {
  const { pathname, hash, key: locationKey } = useLocation();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 260, damping: 32, restDelta: 0.001 });
  const scrollerRef = useRef(null);

  // No page wipe on the first view: the intro covers that one.
  const firstPath = useRef(pathname);
  if (pathname !== firstPath.current) firstPath.current = null;

  useEffect(() => {
    scrollerRef.current = createSmoothScroll();
    return () => scrollerRef.current.destroy();
  }, []);

  useEffect(() => startReveals(), []);

  useEffect(() => {
    rememberEntryPage(pathname);
    applySeo(pathname);
  }, [pathname]);

  const isFirstView = useRef(true);
  useEffect(() => {
    scrollerRef.current?.stop();
    if (!hash) window.scrollTo({ top: 0, behavior: 'instant' });
    const first = isFirstView.current;
    isFirstView.current = false;
    return focusAfterNavigation({ pathname, hash, first });
  }, [pathname, hash, locationKey]);

  return (
    <>
      <motion.div
        className="cp-q-no-print"
        aria-hidden="true"
        style={{
          scaleX,
          transformOrigin: '0% 50%',
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          background: 'var(--cp-blue)',
          zIndex: 70,
          pointerEvents: 'none',
        }}
      />
      <Intro />
      {!firstPath.current && (
        <motion.div
          key={`wipe-${pathname}`}
          className="cp-wipe"
          aria-hidden="true"
          initial={{ scaleY: 1 }}
          animate={{ scaleY: 0 }}
          transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
        />
      )}
      <Header />
      <motion.main
        key={pathname}
        id="main-content"
        tabIndex={-1}
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.main>
      <Footer />
      <FloatingWhatsApp />
    </>
  );
}
