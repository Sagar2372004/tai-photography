import { useEffect, useRef, useState } from 'react';
import './CustomCursor.css';

/**
 * Subtle gold editorial cursor for precision desktop pointers only.
 * Automatically disabled on touch devices and when prefers-reduced-motion is set.
 * Never blocks pointer events or accessibility interactions.
 */
export default function CustomCursor() {
  const ringRef = useRef(null);
  const dotRef = useRef(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const updateState = () => {
      setEnabled(finePointer.matches && !reducedMotion.matches);
    };

    updateState();
    finePointer.addEventListener('change', updateState);
    reducedMotion.addEventListener('change', updateState);

    return () => {
      finePointer.removeEventListener('change', updateState);
      reducedMotion.removeEventListener('change', updateState);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!ring || !dot) return;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let frameId = null;
    let isHoveringInteractive = false;
    let isVisible = false;

    const interactiveSelector =
      'a, button, input, select, textarea, [role="button"], [data-cursor="interactive"]';

    const ensureAnimate = () => {
      if (frameId === null) {
        frameId = window.requestAnimationFrame(animate);
      }
    };

    const handleMouseMove = (event) => {
      mouseX = event.clientX;
      mouseY = event.clientY;
      if (!isVisible) {
        isVisible = true;
        ringX = mouseX;
        ringY = mouseY;
        ring.style.opacity = '1';
        dot.style.opacity = '1';
      }

      const target = event.target?.closest?.(interactiveSelector);
      const nextInteractive = Boolean(target);
      if (nextInteractive !== isHoveringInteractive) {
        isHoveringInteractive = nextInteractive;
        ring.classList.toggle('is-active', isHoveringInteractive);
        dot.classList.toggle('is-active', isHoveringInteractive);
      }

      ensureAnimate();
    };

    const handleMouseLeave = () => {
      isVisible = false;
      ring.style.opacity = '0';
      dot.style.opacity = '0';
    };

    function animate() {
      const dx = mouseX - ringX;
      const dy = mouseY - ringY;
      ringX += dx * 0.2;
      ringY += dy * 0.2;

      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;

      if (isVisible && (Math.abs(dx) > 0.15 || Math.abs(dy) > 0.15)) {
        frameId = window.requestAnimationFrame(animate);
      } else {
        ringX = mouseX;
        ringY = mouseY;
        ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
        frameId = null;
      }
    }

    const handleTouchStart = () => {
      isVisible = false;
      ring.style.opacity = '0';
      dot.style.opacity = '0';
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
        frameId = null;
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchstart', handleTouchStart);
      document.removeEventListener('mouseleave', handleMouseLeave);
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div className="tp-cursor-layer" aria-hidden="true">
      <div ref={ringRef} className="tp-cursor-ring" />
      <div ref={dotRef} className="tp-cursor-dot" />
    </div>
  );
}
