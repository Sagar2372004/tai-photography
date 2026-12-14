import { useEffect, useRef } from 'react';
import './GoldenParticles.css';

/**
 * Lightweight 3D-projected floating golden dust particles canvas.
 * Tracks pointer motion via refs (zero React re-renders), pauses off-screen,
 * halves density on mobile, and disables itself under prefers-reduced-motion.
 */
export default function GoldenParticles({
  density = 40,
  className = '',
  trackPointer = false,
  lensFocusZone = false,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let animId = null;
    let isInView = true;

    const pointer = { targetX: 0, targetY: 0, x: 0, y: 0 };
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    const isSmallScreen = window.innerWidth < 768;
    const count = isSmallScreen ? Math.min(16, Math.round(density * 0.45)) : density;

    const particles = Array.from({ length: count }, () => ({
      x: (Math.random() - 0.5) * 1.8,
      y: (Math.random() - 0.5) * 1.8,
      z: Math.random() * 0.85 + 0.2,
      size: Math.random() * 2.1 + 0.7,
      speedY: -(Math.random() * 0.00042 + 0.00016),
      speedX: (Math.random() - 0.5) * 0.00022,
      phase: Math.random() * Math.PI * 2,
      twinkleSpeed: Math.random() * 0.02 + 0.008,
      isChampagne: Math.random() > 0.5,
    }));

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointerMove = (event) => {
      pointer.targetX = (event.clientX / window.innerWidth - 0.5) * 2;
      pointer.targetY = (event.clientY / window.innerHeight - 0.5) * 2;
    };

    resize();

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              isInView = entries[0]?.isIntersecting ?? true;
            },
            { threshold: 0.02 }
          )
        : null;

    observer?.observe(canvas);
    window.addEventListener('resize', resize, { passive: true });
    if (trackPointer && finePointer) {
      window.addEventListener('mousemove', onPointerMove, { passive: true });
    }

    const render = () => {
      if (isInView && !document.hidden && width > 0 && height > 0) {
        ctx.clearRect(0, 0, width, height);

        pointer.x += (pointer.targetX - pointer.x) * 0.05;
        pointer.y += (pointer.targetY - pointer.y) * 0.05;

        for (let i = 0; i < particles.length; i += 1) {
          const p = particles[i];
          let driftBoost = 1;
          if (lensFocusZone) {
            const dx = p.x - 0.36;
            const dy = p.y;
            if (dx * dx + dy * dy < 0.2) {
              driftBoost = 1.75;
            }
          }
          p.y += p.speedY * driftBoost;
          p.x += p.speedX * driftBoost;
          p.phase += p.twinkleSpeed;

          if (p.y < -0.95) {
            p.y = 0.95;
            p.x = (Math.random() - 0.5) * 1.8;
          }
          if (p.x > 0.98) p.x = -0.98;
          if (p.x < -0.98) p.x = 0.98;

          const perspective = 1 / p.z;
          const screenX =
            width * 0.5 + p.x * width * 0.48 * perspective - pointer.x * (1.2 - p.z) * 26;
          const screenY =
            height * 0.5 + p.y * height * 0.48 * perspective - pointer.y * (1.2 - p.z) * 18;

          if (screenX < -20 || screenX > width + 20 || screenY < -20 || screenY > height + 20) {
            continue;
          }

          const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(p.phase));
          const alpha = Math.min(0.75, (1.12 - p.z) * 0.52 * twinkle);
          const radius = p.size * (0.7 + (1 - p.z) * 1.15);

          const rgb = p.isChampagne ? '232, 213, 163' : '212, 175, 55';
          const grad = ctx.createRadialGradient(screenX, screenY, 0, screenX, screenY, radius * 3.1);
          grad.addColorStop(0, `rgba(${rgb}, ${alpha})`);
          grad.addColorStop(0.45, `rgba(${rgb}, ${alpha * 0.35})`);
          grad.addColorStop(1, `rgba(${rgb}, 0)`);

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(screenX, screenY, radius * 3.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onPointerMove);
      observer?.disconnect();
      if (animId) window.cancelAnimationFrame(animId);
    };
  }, [density, trackPointer, lensFocusZone]);

  return <canvas ref={canvasRef} className={`tp-golden-particles ${className}`.trim()} aria-hidden="true" />;
}
