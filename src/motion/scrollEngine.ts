import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let refreshRafId: number | null = null;

/**
 * Debounced ScrollTrigger geometry refresh invoked when images, webfonts,
 * or dynamic sections finish loading/resizing.
 */
export function scheduleScrollTriggerRefresh(): void {
  if (typeof window === 'undefined') return;
  if (refreshRafId !== null) {
    window.cancelAnimationFrame(refreshRafId);
  }
  refreshRafId = window.requestAnimationFrame(() => {
    refreshRafId = null;
    if (ScrollTrigger.getAll().length > 0) {
      ScrollTrigger.refresh();
    }
  });
}

export interface ScrollChoreographyOptions {
  root: HTMLElement | null;
  reduceMotion: boolean;
  onHeroScrollProgress?: (progress: number) => void;
}

/**
 * Configures GPU-only GSAP ScrollTrigger animations (transform & opacity)
 * with native scrolling, automatic media refresh, OS + UI reduced-motion
 * matching via gsap.matchMedia(), and complete trigger cleanup on unmount.
 */
export function initScrollChoreography({
  root,
  reduceMotion,
  onHeroScrollProgress,
}: ScrollChoreographyOptions): () => void {
  if (!root || typeof window === 'undefined') {
    return () => {};
  }

  let disposed = false;
  const mm = gsap.matchMedia(root);

  const resetElementsImmediate = () => {
    const targets = root.querySelectorAll<HTMLElement>(
      '[data-gsap-reveal], [data-gsap-parallax], [data-gsap-morph]'
    );
    if (targets.length > 0) {
      gsap.set(targets, { opacity: 1, clearProps: 'transform' });
    }
    onHeroScrollProgress?.(0);
  };

  mm.add(
    {
      allowMotion: '(prefers-reduced-motion: no-preference)',
      reducedOs: '(prefers-reduced-motion: reduce)',
    },
    (context) => {
      const { reducedOs } = context.conditions as {
        allowMotion: boolean;
        reducedOs: boolean;
      };

      if (reduceMotion || reducedOs) {
        resetElementsImmediate();
        return;
      }

      // 1. Staggered reveal animations (GPU transform + opacity only, plays once cleanly)
      const revealEls = gsap.utils.toArray<HTMLElement>('[data-gsap-reveal]', root);
      revealEls.forEach((el) => {
        const staggerIdx = Number(el.dataset.gsapStagger || '0');
        gsap.fromTo(
          el,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            delay: Math.min(staggerIdx * 0.08, 0.32),
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              once: true,
            },
          }
        );
      });

      // 2. Reversible GPU Y-parallax on editorial plates inside overflow-hidden containers
      const parallaxEls = gsap.utils.toArray<HTMLElement>('[data-gsap-parallax]', root);
      parallaxEls.forEach((el) => {
        const triggerEl = el.parentElement ?? el;
        gsap.fromTo(
          el,
          { yPercent: -5, scale: 1.08 },
          {
            yPercent: 5,
            scale: 1.08,
            ease: 'none',
            scrollTrigger: {
              trigger: triggerEl,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      });

      // 3. Light architectural rule & SVG morphing synchronized cleanly with scroll
      const morphRules = gsap.utils.toArray<HTMLElement>('[data-gsap-morph="rule"]', root);
      morphRules.forEach((el) => {
        gsap.fromTo(
          el,
          { scaleX: 0.14, opacity: 0.35, transformOrigin: 'left center' },
          {
            scaleX: 1,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top 92%',
              end: 'top 52%',
              scrub: 0.35,
            },
          }
        );
      });

      const morphContours = gsap.utils.toArray<HTMLElement>('[data-gsap-morph="contour"]', root);
      morphContours.forEach((el) => {
        gsap.fromTo(
          el,
          { scaleY: 0.72, scaleX: 1.06, opacity: 0.55, transformOrigin: 'center bottom' },
          {
            scaleY: 1,
            scaleX: 1,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top 92%',
              end: 'top 48%',
              scrub: 0.4,
            },
          }
        );
      });

      // 4. Hero 3D camera choreography driven by native scroll progress (0 -> 1)
      const heroEl = root.querySelector<HTMLElement>('[data-gsap-hero]');
      if (heroEl && onHeroScrollProgress) {
        ScrollTrigger.create({
          trigger: heroEl,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.35,
          onUpdate: (self) => {
            onHeroScrollProgress(self.progress);
          },
        });
      }
    }
  );

  // Refresh after webfonts settle & initial layout commits
  if (typeof document !== 'undefined' && 'fonts' in document) {
    void document.fonts.ready.then(() => {
      if (!disposed) {
        scheduleScrollTriggerRefresh();
      }
    });
  }

  return () => {
    disposed = true;
    onHeroScrollProgress?.(0);
    mm.revert();
  };
}
