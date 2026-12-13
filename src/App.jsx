import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { LanguageProvider } from './context/LanguageContext';
import Loader from './components/Loader/Loader';
import Navbar from './components/Navbar/Navbar';
import CustomCursor from './components/CustomCursor/CustomCursor';
import WhatsAppButton from './components/WhatsAppButton/WhatsAppButton';
import ScrollToTop from './components/ScrollToTop/ScrollToTop';
import Hero from './sections/Hero/Hero';
import About from './sections/About/About';
import Services from './sections/Services/Services';
import Portfolio from './sections/Portfolio/Portfolio';

const WhyChooseUs = lazy(() => import('./sections/WhyChooseUs/WhyChooseUs'));
const Experience = lazy(() => import('./sections/Experience/Experience'));
const Testimonials = lazy(() => import('./sections/Testimonials/Testimonials'));
const FAQ = lazy(() => import('./sections/FAQ/FAQ'));
const CTA = lazy(() => import('./sections/CTA/CTA'));
const Contact = lazy(() => import('./sections/Contact/Contact'));
const Footer = lazy(() => import('./components/Footer/Footer'));

const INTRO_STORAGE_KEY = 'tai_intro_seen';

function shouldShowInitialIntro() {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    return window.sessionStorage.getItem(INTRO_STORAGE_KEY) !== '1';
  } catch {
    return true;
  }
}

export default function App() {
  const [portfolioCategory, setPortfolioCategory] = useState('All');
  const [introOpen, setIntroOpen] = useState(shouldShowInitialIntro);
  const [introRunId, setIntroRunId] = useState(0);

  const handleIntroComplete = useCallback(() => {
    try {
      window.sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
    } catch {
      // Ignore storage failures in restricted contexts
    }
    setIntroOpen(false);
  }, []);

  const handleReplayIntro = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setIntroRunId((n) => n + 1);
    setIntroOpen(true);
  }, []);

  useEffect(() => {
    if (!introOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [introOpen]);

  return (
    <LanguageProvider>
      <MotionConfig reducedMotion="user">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>

        <Loader
          isOpen={introOpen}
          runId={introRunId}
          onComplete={handleIntroComplete}
        />
        <CustomCursor />
        <Navbar />

        <main id="main-content">
          <Hero />
          <About />
          <Services onSelectCategory={setPortfolioCategory} />
          <Portfolio
            activeCategory={portfolioCategory}
            onCategoryChange={setPortfolioCategory}
          />

          <Suspense fallback={<div style={{ minHeight: '200px' }} aria-hidden="true" />}>
            <WhyChooseUs />
            <Experience />
            <Testimonials />
            <FAQ />
            <CTA />
            <Contact />
          </Suspense>
        </main>

        <Suspense fallback={null}>
          <Footer onReplayIntro={handleReplayIntro} />
        </Suspense>

        <ScrollToTop />
        <WhatsAppButton />
      </MotionConfig>
    </LanguageProvider>
  );
}
