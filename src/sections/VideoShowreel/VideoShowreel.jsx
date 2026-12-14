import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import SectionHeading from '../../components/SectionHeading/SectionHeading';
import { useLanguage } from '../../context/useLanguage';
import { TRANSLATIONS } from '../../data/translations';
import { LUXURY_EASE, VIEWPORT_ONCE } from '../../utils/animations';
import './VideoShowreel.css';

export default function VideoShowreel() {
  const { lang } = useLanguage();
  const t = TRANSLATIONS[lang].videoShowreel;
  const shouldReduceMotion = Boolean(useReducedMotion());

  const videoRef = useRef(null);
  const frameRef = useRef(null);
  const userPausedRef = useRef(false);

  const [isInView, setIsInView] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isPortraitSource, setIsPortraitSource] = useState(false);

  const controlsLabels =
    lang === 'mr'
      ? {
          play: 'व्हिडिओ प्ले करा',
          pause: 'व्हिडिओ थांबवा',
          mute: 'आवाज बंद करा',
          unmute: 'आवाज सुरू करा',
        }
      : {
          play: 'Play video',
          pause: 'Pause video',
          mute: 'Mute video',
          unmute: 'Unmute video',
        };

  // Sync muted property cleanly with DOM <video>
  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    videoEl.defaultMuted = true;
    videoEl.muted = isMuted;
  }, [isMuted]);

  // Autoplay only when section is in view and prefers-reduced-motion is off
  useEffect(() => {
    const frameEl = frameRef.current;
    const videoEl = videoRef.current;
    if (!frameEl || !videoEl || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const visible = Boolean(entry && entry.isIntersecting && entry.intersectionRatio >= 0.35);
        setIsInView(visible);

        if (shouldReduceMotion) return;

        if (visible && !userPausedRef.current) {
          videoEl.muted = true;
          const playPromise = videoEl.play();
          if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch(() => {
              setIsPlaying(false);
            });
          }
        } else if (!visible && !videoEl.paused) {
          videoEl.pause();
        }
      },
      { threshold: [0, 0.35, 0.6] }
    );

    observer.observe(frameEl);
    return () => observer.disconnect();
  }, [shouldReduceMotion]);

  const handleTogglePlay = useCallback(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;

    if (videoEl.paused) {
      userPausedRef.current = false;
      const playPromise = videoEl.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          setIsPlaying(false);
        });
      }
    } else {
      userPausedRef.current = true;
      videoEl.pause();
    }
  }, []);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (videoRef.current) {
        videoRef.current.muted = next;
      }
      return next;
    });
  }, []);

  const handleLoadedMetadata = useCallback(() => {
    const videoEl = videoRef.current;
    if (!videoEl || !videoEl.videoWidth || !videoEl.videoHeight) return;
    setIsPortraitSource(videoEl.videoHeight > videoEl.videoWidth);
  }, []);

  const frameMotionProps = shouldReduceMotion
    ? { initial: false }
    : {
        initial: { opacity: 0, y: 28 },
        whileInView: { opacity: 1, y: 0 },
        viewport: VIEWPORT_ONCE,
        transition: { duration: 0.78, ease: LUXURY_EASE },
      };

  return (
    <section
      id="video-showreel"
      className="section tp-video-section"
      aria-labelledby="video-heading"
    >
      <div className="container">
        <SectionHeading id="video-heading" eyebrow={t.eyebrow} title={t.title} />

        <motion.div
          ref={frameRef}
          className={`tp-video-frame ${isPortraitSource ? 'is-portrait' : ''}`}
          {...frameMotionProps}
        >
          <video
            ref={videoRef}
            className="tp-video-element"
            src="/videos/nikhil-achal-eng.mp4"
            poster="/images/tai-gold-banner-mr.webp"
            muted={isMuted}
            autoPlay={!shouldReduceMotion && isInView}
            loop
            playsInline
            preload="metadata"
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onError={() => setIsPlaying(false)}
            onLoadedMetadata={handleLoadedMetadata}
          />

          <div className="tp-video-vignette" aria-hidden="true" />

          {!isPlaying && (
            <button
              type="button"
              className="tp-video-center-play"
              onClick={handleTogglePlay}
              aria-label={controlsLabels.play}
            >
              <Play size={28} fill="currentColor" aria-hidden="true" />
            </button>
          )}

          <div className="tp-video-controls">
            <button
              type="button"
              className="tp-video-ctrl-btn"
              onClick={handleTogglePlay}
              aria-label={isPlaying ? controlsLabels.pause : controlsLabels.play}
            >
              {isPlaying ? (
                <Pause size={17} aria-hidden="true" />
              ) : (
                <Play size={17} fill="currentColor" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              className="tp-video-ctrl-btn"
              onClick={handleToggleMute}
              aria-label={isMuted ? controlsLabels.unmute : controlsLabels.mute}
              aria-pressed={!isMuted}
            >
              {isMuted ? (
                <VolumeX size={17} aria-hidden="true" />
              ) : (
                <Volume2 size={17} aria-hidden="true" />
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
