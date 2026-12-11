import { useEffect, RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { PageId } from './CinematicNavbar';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({
  limitCallbacks: true,
  ignoreMobileResize: true,
});

const CLIP_FROM: Record<string, string> = {
  right: 'inset(0% 0% 0% 100%)',
  left: 'inset(0% 100% 0% 0%)',
  up: 'inset(100% 0% 0% 0%)',
  down: 'inset(0% 0% 100% 0%)',
  diagonal: 'inset(100% 0% 0% 100%)',
};
const CLIP_FULL = 'inset(0% 0% 0% 0%)';

/**
 * Bidirectional scroll-scrubbed GSAP + ScrollTrigger choreography across all
 * 4 pages and the shared footer.
 *
 * - Restores directional masked clip-path curtain reveals + slow zoom inertia.
 * - Slow, silky `1.4–1.85` scrub inertia synchronized with Lenis smooth scroll.
 * - Automatic `IntersectionObserver` pauses offscreen 1080p `<video>` streams.
 * - Services 01–05 reveal full heading & body copy cleanly during approach so text
 *   is always 100% legible on both desktop and mobile while pinned showcases glide smoothly.
 */
export function usePageScrollAnimations(
  containerRef: RefObject<HTMLDivElement | null>,
  currentPage: PageId,
  refreshKey?: string
) {
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    // Auto-pause offscreen 1080p videos to keep scrolling smooth on desktop and mobile
    const videos = Array.from(root.querySelectorAll<HTMLVideoElement>('video'));
    let videoObserver: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined' && videos.length > 0) {
      videoObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const vid = entry.target as HTMLVideoElement;
            if (entry.isIntersecting) {
              if (vid.paused) {
                vid.play().catch(() => {});
              }
            } else if (!vid.paused) {
              vid.pause();
            }
          });
        },
        { rootMargin: '220px 0px', threshold: 0.01 }
      );
      videos.forEach((v) => videoObserver?.observe(v));
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      return () => {
        videoObserver?.disconnect();
      };
    }

    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    const settleTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 520);

    // Ensure ScrollTrigger recalculates whenever an uncached image finishes loading
    let imgRefreshTimer: number | null = null;
    const handleImageLoad = () => {
      if (imgRefreshTimer !== null) {
        window.clearTimeout(imgRefreshTimer);
      }
      imgRefreshTimer = window.setTimeout(() => {
        ScrollTrigger.refresh();
      }, 80);
    };
    const pendingImages = Array.from(root.querySelectorAll<HTMLImageElement>('img')).filter(
      (img) => !img.complete
    );
    pendingImages.forEach((img) => img.addEventListener('load', handleImageLoad, { once: true }));

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // =====================================================================
      // 1. UNIVERSAL HERO VIDEO & HERO CONTENT PARALLAX (Desktop, GPU-only)
      // =====================================================================
      mm.add('(min-width: 768px)', () => {
        const heroVideos = gsap.utils.toArray<HTMLElement>('[data-gsap="hero-video"]');
        heroVideos.forEach((vid) => {
          const heroSection = vid.closest('section, #home');
          if (!heroSection) return;
          gsap.fromTo(
            vid,
            { scale: 1.0, yPercent: 0 },
            {
              scale: 1.07,
              yPercent: 7,
              ease: 'none',
              force3D: true,
              scrollTrigger: {
                trigger: heroSection,
                start: 'top top',
                end: 'bottom top',
                scrub: 1.55,
              },
            }
          );
        });

        // Vertical-only parallax glide on hero content wrapper (never conflicts with Motion mount opacity)
        const heroContentBlocks = gsap.utils.toArray<HTMLElement>('[data-gsap="hero-content"]');
        heroContentBlocks.forEach((container) => {
          const heroSection = container.closest('section, #home');
          if (!heroSection) return;
          gsap.fromTo(
            container,
            { y: 0 },
            {
              y: -36,
              ease: 'none',
              force3D: true,
              scrollTrigger: {
                trigger: heroSection,
                start: 'top top',
                end: 'bottom top',
                scrub: 1.55,
              },
            }
          );
        });
      });

      // =====================================================================
      // 2. INDIVIDUAL SCROLL-SCRUBBED TEXT ANIMATIONS (EVERY TEXT ELEMENT)
      // =====================================================================
      const eyebrows = gsap.utils.toArray<HTMLElement>('[data-gsap="eyebrow"]');
      eyebrows.forEach((el) => {
        gsap.fromTo(
          el,
          { x: -24, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            ease: 'power2.out',
            force3D: true,
            scrollTrigger: {
              trigger: el,
              start: 'top 96%',
              end: 'top 72%',
              scrub: 1.4,
            },
          }
        );
      });

      const serviceNums = gsap.utils.toArray<HTMLElement>('[data-gsap="service-num"]');
      serviceNums.forEach((el) => {
        gsap.fromTo(
          el,
          { x: -22, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            ease: 'power2.out',
            force3D: true,
            scrollTrigger: {
              trigger: el,
              start: 'top 96%',
              end: 'top 72%',
              scrub: 1.4,
            },
          }
        );
      });

      const expandRules = gsap.utils.toArray<HTMLElement>('[data-gsap="expand-rule"]');
      expandRules.forEach((el) => {
        gsap.fromTo(
          el,
          { scaleX: 0, transformOrigin: 'left center' },
          {
            scaleX: 1,
            ease: 'power2.out',
            force3D: true,
            scrollTrigger: {
              trigger: el,
              start: 'top 95%',
              end: 'top 70%',
              scrub: 1.4,
            },
          }
        );
      });

      const maskLines = gsap.utils.toArray<HTMLElement>('[data-gsap="mask-line"]');
      maskLines.forEach((el) => {
        const triggerEl = el.parentElement || el;
        gsap.fromTo(
          el,
          { yPercent: 105, opacity: 0.05 },
          {
            yPercent: 0,
            opacity: 1,
            ease: 'power3.out',
            force3D: true,
            scrollTrigger: {
              trigger: triggerEl,
              start: 'top 96%',
              end: 'top 68%',
              scrub: 1.55,
            },
          }
        );
      });

      const paragraphs = gsap.utils.toArray<HTMLElement>('[data-gsap="para"]');
      paragraphs.forEach((el) => {
        gsap.fromTo(
          el,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            ease: 'power2.out',
            force3D: true,
            scrollTrigger: {
              trigger: el,
              start: 'top 97%',
              end: 'top 72%',
              scrub: 1.4,
            },
          }
        );
      });

      const bullets = gsap.utils.toArray<HTMLElement>('[data-gsap="bullet"]');
      bullets.forEach((el) => {
        gsap.fromTo(
          el,
          { x: -20, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            ease: 'power2.out',
            force3D: true,
            scrollTrigger: {
              trigger: el,
              start: 'top 97%',
              end: 'top 74%',
              scrub: 1.4,
            },
          }
        );
      });

      // =====================================================================
      // 3. DIRECTIONAL MASKED CLIP-PATH IMAGE & VIDEO REVEALS + SLOW ZOOM
      // =====================================================================
      const mediaReveals = gsap.utils.toArray<HTMLElement>('[data-gsap="media-reveal"]');
      mediaReveals.forEach((wrapper) => {
        const dir = wrapper.dataset.revealDir || 'up';
        const fromClip = CLIP_FROM[dir] || CLIP_FROM.up;
        const innerMedia = wrapper.querySelector<HTMLElement>('img, video');

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: wrapper,
            start: 'top 95%',
            end: 'top 46%',
            scrub: 1.65,
          },
        });

        tl.fromTo(
          wrapper,
          { clipPath: fromClip },
          {
            clipPath: CLIP_FULL,
            ease: 'power3.out',
          },
          0
        );

        if (innerMedia) {
          tl.fromTo(
            innerMedia,
            { scale: 1.14 },
            {
              scale: 1.0,
              ease: 'power3.out',
              force3D: true,
            },
            0
          );
        }
      });

      // =====================================================================
      // 4. CONTINUOUS SCROLL-LINKED PARALLAX ON LARGE IMAGERY (Desktop)
      // =====================================================================
      mm.add('(min-width: 1024px)', () => {
        const parallaxItems = gsap.utils.toArray<HTMLElement>('[data-gsap="parallax-media"]');
        parallaxItems.forEach((el) => {
          const speed = Number(el.dataset.parallaxSpeed || '24');
          gsap.fromTo(
            el,
            { y: -speed * 0.5 },
            {
              y: speed * 0.5,
              ease: 'none',
              force3D: true,
              scrollTrigger: {
                trigger: el,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1.75,
              },
            }
          );
        });
      });

      // =====================================================================
      // 5. PAGE-SPECIFIC SCROLL-SCRUBBED CHOREOGRAPHY
      // =====================================================================

      if (currentPage === 'home') {
        const servicesSection = root.querySelector<HTMLElement>('#services');
        const homeCards = gsap.utils.toArray<HTMLElement>('[data-gsap="home-service-card"]');

        // Distinct slow, smooth entrance profile for each of the 5 Home service cards
        const cardChoreography = [
          // 1. Vinyl Wraps: diagonal rise from bottom-left + upward curtain wipe
          { x: -46, y: 92, rotation: -10, scale: 0.88, clipFrom: 'inset(100% 0% 0% 0%)', imgScale: 1.22 },
          // 2. PPF: float down from upper-left with counter-tilt + downward curtain wipe
          { x: -16, y: -76, rotation: 9, scale: 0.9, clipFrom: 'inset(0% 0% 100% 0%)', imgScale: 1.2 },
          // 3. Custom Graphics: dramatic center rise + vertical center-out iris reveal
          { x: 0, y: 112, rotation: 0, scale: 0.82, clipFrom: 'inset(50% 0% 50% 0%)', imgScale: 1.24 },
          // 4. Powder Coating: sweep down from upper-right + left-to-right curtain wipe
          { x: 24, y: -70, rotation: -9, scale: 0.9, clipFrom: 'inset(0% 100% 0% 0%)', imgScale: 1.2 },
          // 5. Ceramic Coating: diagonal rise from bottom-right + right-to-left curtain wipe
          { x: 48, y: 96, rotation: 10, scale: 0.88, clipFrom: 'inset(0% 0% 0% 100%)', imgScale: 1.22 },
        ];

        // Desktop / Tablet: Coordinated sweeping 5-card choreography with slow, silky scrub
        mm.add('(min-width: 768px)', () => {
          if (!servicesSection || !homeCards.length) return;

          const cardsTl = gsap.timeline({
            scrollTrigger: {
              trigger: servicesSection,
              start: 'top 90%',
              end: 'center 42%',
              scrub: 1.85,
            },
          });

          homeCards.forEach((card, i) => {
            const cfg = cardChoreography[i % cardChoreography.length];
            const innerCard = card.firstElementChild as HTMLElement | null;
            const img = card.querySelector<HTMLElement>('img');
            const offset = i * 0.16;

            cardsTl.fromTo(
              card,
              {
                x: cfg.x,
                y: cfg.y,
                rotation: cfg.rotation,
                scale: cfg.scale,
                opacity: 0,
              },
              {
                x: 0,
                y: 0,
                rotation: 0,
                scale: 1,
                opacity: 1,
                duration: 0.95,
                ease: 'power3.out',
                force3D: true,
              },
              offset
            );

            if (innerCard) {
              cardsTl.fromTo(
                innerCard,
                { clipPath: cfg.clipFrom },
                {
                  clipPath: CLIP_FULL,
                  duration: 0.9,
                  ease: 'power3.out',
                },
                offset + 0.04
              );
            }

            if (img) {
              cardsTl.fromTo(
                img,
                { scale: cfg.imgScale },
                {
                  scale: 1.0,
                  duration: 1.05,
                  ease: 'power3.out',
                  force3D: true,
                },
                offset + 0.04
              );
            }
          });
        });

        // Mobile (< 768px): Individual unique per-card scroll reveals as each enters view
        mm.add('(max-width: 767px)', () => {
          homeCards.forEach((card, i) => {
            const cfg = cardChoreography[i % cardChoreography.length];
            const innerCard = card.firstElementChild as HTMLElement | null;
            const img = card.querySelector<HTMLElement>('img');
            const mobileFromX = i === 4 ? 0 : i % 2 === 0 ? -28 : 28;
            const mobileFromY = i === 4 ? 54 : 44;

            const tl = gsap.timeline({
              scrollTrigger: {
                trigger: card,
                start: 'top 95%',
                end: 'top 56%',
                scrub: 1.5,
              },
            });

            tl.fromTo(
              card,
              { x: mobileFromX, y: mobileFromY, scale: 0.92, opacity: 0 },
              { x: 0, y: 0, scale: 1, opacity: 1, ease: 'power3.out', force3D: true },
              0
            );

            if (innerCard) {
              tl.fromTo(
                innerCard,
                { clipPath: cfg.clipFrom },
                { clipPath: CLIP_FULL, ease: 'power3.out' },
                0
              );
            }

            if (img) {
              tl.fromTo(
                img,
                { scale: 1.16 },
                { scale: 1.0, ease: 'power3.out', force3D: true },
                0
              );
            }
          });
        });

        const reviewBanner = root.querySelector<HTMLElement>('[data-gsap="reviews-banner"]');
        if (reviewBanner) {
          gsap.fromTo(
            reviewBanner,
            { y: 46, scale: 0.96, opacity: 0.15 },
            {
              y: 0,
              scale: 1,
              opacity: 1,
              ease: 'power3.out',
              force3D: true,
              scrollTrigger: {
                trigger: reviewBanner,
                start: 'top 95%',
                end: 'top 55%',
                scrub: 1.65,
              },
            }
          );
        }
      }

      if (currentPage === 'services') {
        // A. 5-COLUMN SERVICES STRIP (Desktop only — sweeping 01→05 cascade + upward curtain reveal)
        mm.add('(min-width: 1024px)', () => {
          const stripSection = root.querySelector<HTMLElement>('#services-columns-strip');
          const stripCols = gsap.utils.toArray<HTMLElement>('[data-gsap="service-strip-col"]');

          if (stripSection && stripCols.length) {
            const stripTl = gsap.timeline({
              scrollTrigger: {
                trigger: stripSection,
                start: 'top 92%',
                end: 'top 18%',
                scrub: 1.55,
              },
            });

            stripCols.forEach((col, i) => {
              const offset = i * 0.16;
              const num = col.querySelector<HTMLElement>('[data-gsap="strip-num"]');
              const heading = col.querySelector<HTMLElement>('h3');
              const desc = col.querySelector<HTMLElement>('p');
              const imgWrap = col.querySelector<HTMLElement>('[data-gsap="strip-img-wrap"]');
              const img = col.querySelector<HTMLElement>('img');

              stripTl.fromTo(
                col,
                { y: 76, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.65, ease: 'power3.out', force3D: true },
                offset
              );

              if (num) {
                stripTl.fromTo(
                  num,
                  { x: -18, opacity: 0 },
                  { x: 0, opacity: 1, duration: 0.35, ease: 'power2.out', force3D: true },
                  offset + 0.08
                );
              }
              if (heading) {
                stripTl.fromTo(
                  heading,
                  { y: 28, opacity: 0 },
                  { y: 0, opacity: 1, duration: 0.45, ease: 'power3.out', force3D: true },
                  offset + 0.14
                );
              }
              if (desc) {
                stripTl.fromTo(
                  desc,
                  { y: 20, opacity: 0 },
                  { y: 0, opacity: 1, duration: 0.45, ease: 'power2.out', force3D: true },
                  offset + 0.2
                );
              }
              if (imgWrap) {
                stripTl.fromTo(
                  imgWrap,
                  { clipPath: 'inset(100% 0% 0% 0%)' },
                  { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.72, ease: 'power3.out' },
                  offset + 0.16
                );
              }
              if (img) {
                stripTl.fromTo(
                  img,
                  { scale: 1.18, y: 24 },
                  { scale: 1.0, y: 0, duration: 0.78, ease: 'power3.out', force3D: true },
                  offset + 0.16
                );
              }
            });
          }
        });

        // B. ALL 5 SERVICE SHOWCASES (01–05) — IDENTICAL SMOOTH GPU PINNED SEQUENCE
        const pinnedServices = gsap.utils.toArray<HTMLElement>('[data-gsap="pinned-service"]');

        mm.add('(min-width: 1024px)', () => {
          pinnedServices.forEach((section) => {
            const side = section.dataset.visualSide || 'right';
            const visualWrap = section.querySelector<HTMLElement>('[data-gsap="service-stage-visual"]');
            const visualImg = visualWrap?.querySelector<HTMLElement>('img') || null;
            const num = section.querySelector<HTMLElement>('[data-gsap="service-stage-num"]');
            const rule = section.querySelector<HTMLElement>('[data-gsap="service-stage-rule"]');
            const lines = section.querySelectorAll<HTMLElement>('[data-gsap="service-stage-line"]');
            const copies = section.querySelectorAll<HTMLElement>('[data-gsap="service-stage-copy"]');
            const items = section.querySelectorAll<HTMLElement>('[data-gsap="service-stage-item"]');

            const visualFromClip = side === 'left' ? CLIP_FROM.left : CLIP_FROM.right;
            const startX = side === 'left' ? -2.5 : 2.5;
            const endX = side === 'left' ? 1.5 : -1.5;

            // Phase 1: Approach Scrub — masked curtain visual reveal + number, rule, headline & crisp body copy
            const approachTl = gsap.timeline({
              scrollTrigger: {
                trigger: section,
                start: 'top 94%',
                end: 'center center',
                scrub: 1.6,
              },
            });

            if (visualWrap) {
              approachTl.fromTo(
                visualWrap,
                { clipPath: visualFromClip },
                { clipPath: CLIP_FULL, ease: 'power3.out', duration: 0.9 },
                0
              );
            }

            if (num) {
              approachTl.fromTo(
                num,
                { x: -22, opacity: 0 },
                { x: 0, opacity: 1, ease: 'power2.out', duration: 0.4, force3D: true },
                0.04
              );
            }

            if (rule) {
              approachTl.fromTo(
                rule,
                { scaleX: 0, transformOrigin: 'left center' },
                { scaleX: 1, ease: 'power2.out', duration: 0.5, force3D: true },
                0.1
              );
            }

            if (lines.length) {
              approachTl.fromTo(
                lines,
                { yPercent: 105, opacity: 0.05 },
                { yPercent: 0, opacity: 1, stagger: 0.1, ease: 'power3.out', duration: 0.6, force3D: true },
                0.12
              );
            }

            if (copies.length) {
              approachTl.fromTo(
                copies,
                { y: 26, opacity: 0 },
                { y: 0, opacity: 1, stagger: 0.12, ease: 'power2.out', duration: 0.55, force3D: true },
                0.28
              );
            }

            // Phase 2: Pinned Cinematic Showcase Scrub — smooth 4K visual glide + feature bullets/icons stagger
            const pinTl = gsap.timeline({
              scrollTrigger: {
                trigger: section,
                start: 'center center',
                end: '+=52%',
                pin: true,
                pinSpacing: true,
                scrub: 1.65,
                anticipatePin: 1,
              },
            });

            if (visualImg) {
              pinTl.fromTo(
                visualImg,
                { scale: 1.07, xPercent: startX },
                { scale: 1.0, xPercent: endX, ease: 'none', duration: 1, force3D: true },
                0
              );
            }

            if (items.length) {
              pinTl.fromTo(
                items,
                { y: 18, opacity: 0.2 },
                { y: 0, opacity: 1, stagger: 0.14, ease: 'power2.out', duration: 0.5, force3D: true },
                0.06
              );
            }
          });
        });

        // Mobile / Tablet (< 1024px): Smooth GPU scroll-scrubbed reveals with generous early completion
        mm.add('(max-width: 1023px)', () => {
          pinnedServices.forEach((section) => {
            const visualWrap = section.querySelector<HTMLElement>('[data-gsap="service-stage-visual"]');
            const visualImg = visualWrap?.querySelector<HTMLElement>('img') || null;
            const num = section.querySelector<HTMLElement>('[data-gsap="service-stage-num"]');
            const rule = section.querySelector<HTMLElement>('[data-gsap="service-stage-rule"]');
            const lines = section.querySelectorAll<HTMLElement>('[data-gsap="service-stage-line"]');
            const copies = section.querySelectorAll<HTMLElement>('[data-gsap="service-stage-copy"]');
            const items = section.querySelectorAll<HTMLElement>('[data-gsap="service-stage-item"]');

            if (visualWrap) {
              const vTl = gsap.timeline({
                scrollTrigger: {
                  trigger: section,
                  start: 'top 95%',
                  end: 'top 48%',
                  scrub: 1.4,
                },
              });
              vTl.fromTo(
                visualWrap,
                { opacity: 0.72 },
                { opacity: 1, ease: 'power2.out', force3D: true },
                0
              );
              if (visualImg) {
                vTl.fromTo(visualImg, { scale: 1.08 }, { scale: 1.0, ease: 'power2.out', force3D: true }, 0);
              }
            }

            if (num) {
              gsap.fromTo(
                num,
                { x: -18, opacity: 0 },
                {
                  x: 0,
                  opacity: 1,
                  force3D: true,
                  scrollTrigger: { trigger: num, start: 'top 96%', end: 'top 74%', scrub: 1.4 },
                }
              );
            }

            if (rule) {
              gsap.fromTo(
                rule,
                { scaleX: 0, transformOrigin: 'left center' },
                {
                  scaleX: 1,
                  force3D: true,
                  scrollTrigger: { trigger: rule, start: 'top 96%', end: 'top 74%', scrub: 1.4 },
                }
              );
            }

            lines.forEach((line) => {
              gsap.fromTo(
                line,
                { yPercent: 105, opacity: 0.05 },
                {
                  yPercent: 0,
                  opacity: 1,
                  force3D: true,
                  scrollTrigger: { trigger: line.parentElement || line, start: 'top 96%', end: 'top 72%', scrub: 1.4 },
                }
              );
            });

            copies.forEach((copy) => {
              gsap.fromTo(
                copy,
                { y: 22, opacity: 0 },
                {
                  y: 0,
                  opacity: 1,
                  force3D: true,
                  scrollTrigger: { trigger: copy, start: 'top 97%', end: 'top 74%', scrub: 1.4 },
                }
              );
            });

            items.forEach((item) => {
              gsap.fromTo(
                item,
                { y: 18, opacity: 0 },
                {
                  y: 0,
                  opacity: 1,
                  force3D: true,
                  scrollTrigger: { trigger: item, start: 'top 97%', end: 'top 76%', scrub: 1.4 },
                }
              );
            });
          });
        });

        const ctaSlashes = gsap.utils.toArray<HTMLElement>('[data-gsap="cta-slash"]');
        ctaSlashes.forEach((slash, idx) => {
          gsap.fromTo(
            slash,
            { scaleY: 0, transformOrigin: 'top center' },
            {
              scaleY: 1,
              ease: 'power2.out',
              force3D: true,
              scrollTrigger: {
                trigger: slash.closest('section'),
                start: `top ${95 - idx * 4}%`,
                end: 'top 56%',
                scrub: 1.55,
              },
            }
          );
        });
      }

      if (currentPage === 'gallery') {
        const cardMedias = gsap.utils.toArray<HTMLElement>('[data-gsap="gallery-card-media"]');
        cardMedias.forEach((wrap) => {
          const dir = wrap.dataset.revealDir || 'up';
          const fromClip = CLIP_FROM[dir] || CLIP_FROM.up;
          const img = wrap.querySelector<HTMLElement>('img');

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: wrap,
              start: 'top 95%',
              end: 'top 52%',
              scrub: 1.6,
            },
          });

          tl.fromTo(
            wrap,
            { clipPath: fromClip },
            { clipPath: CLIP_FULL, ease: 'power3.out' },
            0
          );

          if (img) {
            tl.fromTo(img, { scale: 1.14 }, { scale: 1.0, ease: 'power3.out', force3D: true }, 0);
          }
        });

        const cardTexts = gsap.utils.toArray<HTMLElement>('[data-gsap="gallery-card-text"]');
        cardTexts.forEach((el) => {
          gsap.fromTo(
            el,
            { y: 16, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              ease: 'power2.out',
              force3D: true,
              scrollTrigger: {
                trigger: el.closest('.group') || el,
                start: 'top 94%',
                end: 'top 64%',
                scrub: 1.4,
              },
            }
          );
        });

        const counters = gsap.utils.toArray<HTMLElement>('[data-gsap="count-up"]');
        counters.forEach((counter) => {
          const target = Number(counter.dataset.target || '0');
          const suffix = counter.dataset.suffix || '';
          const obj = { val: 0 };

          gsap.to(obj, {
            val: target,
            ease: 'none',
            scrollTrigger: {
              trigger: counter,
              start: 'top 95%',
              end: 'top 60%',
              scrub: 1.55,
            },
            onUpdate: () => {
              counter.textContent = `${Math.round(obj.val)}${suffix}`;
            },
          });
        });

        mm.add('(min-width: 768px)', () => {
          const accentSq = gsap.utils.toArray<HTMLElement>('[data-gsap="floating-accent"]');
          accentSq.forEach((sq, idx) => {
            gsap.to(sq, {
              y: idx % 2 === 0 ? -24 : 24,
              ease: 'none',
              force3D: true,
              scrollTrigger: {
                trigger: sq.closest('section'),
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1.75,
              },
            });
          });
        });
      }

      if (currentPage === 'contact') {
        const detailRows = gsap.utils.toArray<HTMLElement>('[data-gsap="contact-detail"]');
        detailRows.forEach((row) => {
          gsap.fromTo(
            row,
            { x: -24, opacity: 0 },
            {
              x: 0,
              opacity: 1,
              ease: 'power2.out',
              force3D: true,
              scrollTrigger: {
                trigger: row,
                start: 'top 96%',
                end: 'top 72%',
                scrub: 1.4,
              },
            }
          );
        });

        const formFields = gsap.utils.toArray<HTMLElement>('[data-gsap="form-field"]');
        formFields.forEach((field) => {
          gsap.fromTo(
            field,
            { y: 24, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              ease: 'power2.out',
              force3D: true,
              scrollTrigger: {
                trigger: field,
                start: 'top 97%',
                end: 'top 74%',
                scrub: 1.4,
              },
            }
          );
        });

        const workshopLine = root.querySelector<HTMLElement>('[data-gsap="workshop-lime-line"]');
        if (workshopLine) {
          gsap.fromTo(
            workshopLine,
            { opacity: 0, yPercent: -22 },
            {
              opacity: 1,
              yPercent: 0,
              ease: 'power2.out',
              force3D: true,
              scrollTrigger: {
                trigger: '#drop-message',
                start: 'top 92%',
                end: 'top 46%',
                scrub: 1.55,
              },
            }
          );
        }
      }

      // =====================================================================
      // 6. SHARED FOOTER SCROLL-SCRUBBED STAGGER + SILHOUETTE
      // =====================================================================
      const footerEl = root.querySelector<HTMLElement>('footer');
      if (footerEl) {
        const footerCols = gsap.utils.toArray<HTMLElement>('[data-gsap="footer-col"]');
        const footerCar = root.querySelector<HTMLElement>('[data-gsap="footer-car"]');

        const footerTl = gsap.timeline({
          scrollTrigger: {
            trigger: footerEl,
            start: 'top 99%',
            end: 'bottom 100%',
            scrub: 1.4,
          },
        });

        if (footerCols.length) {
          footerTl.fromTo(
            footerCols,
            { y: 26, opacity: 0 },
            { y: 0, opacity: 1, stagger: 0.12, ease: 'power2.out', duration: 0.7, force3D: true },
            0
          );
        }

        if (footerCar) {
          footerTl.fromTo(
            footerCar,
            { xPercent: 14, opacity: 0 },
            { xPercent: 0, opacity: 1, ease: 'power2.out', duration: 0.9, force3D: true },
            0.08
          );
        }
      }
    }, root);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(settleTimer);
      if (imgRefreshTimer !== null) {
        window.clearTimeout(imgRefreshTimer);
      }
      pendingImages.forEach((img) => img.removeEventListener('load', handleImageLoad));
      videoObserver?.disconnect();
      ctx.revert();
    };
  }, [containerRef, currentPage, refreshKey]);
}
