import { useEffect, RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { PageId } from './CinematicNavbar';

gsap.registerPlugin(ScrollTrigger);

const CLIP_DIRECTIONS: Record<string, string> = {
  right: 'inset(0% 0% 0% 100%)',
  left: 'inset(0% 100% 0% 0%)',
  up: 'inset(100% 0% 0% 0%)',
  down: 'inset(0% 0% 100% 0%)',
  diagonal: 'polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)',
};

/**
 * True scroll-scrubbed GSAP + ScrollTrigger choreography across all 4 pages
 * and the shared footer. Every individual text line, eyebrow, paragraph, bullet,
 * form field, card, and image animates directly in sync with scroll progress
 * (both scrolling down and scrolling back up) with slow, weighted easing.
 * All 5 service showcases on the Services page share the same smooth desktop
 * pinned scroll sequence.
 */
export function usePageScrollAnimations(
  containerRef: RefObject<HTMLDivElement | null>,
  currentPage: PageId,
  refreshKey?: string
) {
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      return;
    }

    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    const settleTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 640);

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // =====================================================================
      // 1. UNIVERSAL HERO VIDEO & INDIVIDUAL HERO TEXT SCROLL SCRUB (All 4 pages)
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
              scale: 1.12,
              yPercent: 10,
              ease: 'none',
              scrollTrigger: {
                trigger: heroSection,
                start: 'top top',
                end: 'bottom top',
                scrub: 1.85,
              },
            }
          );
        });

        // Gentle vertical-only parallax glide on the hero content wrapper (never conflicts with Motion mount opacity)
        const heroContentBlocks = gsap.utils.toArray<HTMLElement>('[data-gsap="hero-content"]');
        heroContentBlocks.forEach((container) => {
          const heroSection = container.closest('section, #home');
          if (!heroSection) return;
          gsap.fromTo(
            container,
            { y: 0 },
            {
              y: -40,
              ease: 'none',
              scrollTrigger: {
                trigger: heroSection,
                start: 'top top',
                end: 'bottom top',
                scrub: 1.65,
              },
            }
          );
        });
      });

      // =====================================================================
      // 2. INDIVIDUAL SCROLL-SCRUBBED TEXT ANIMATIONS (EVERY TEXT ELEMENT)
      //    Each eyebrow, headline line, paragraph, bullet, detail & field has
      //    its own independent ScrollTrigger with scrub so scrolling up & down
      //    smoothly drives every single text block individually.
      // =====================================================================
      const eyebrows = gsap.utils.toArray<HTMLElement>('[data-gsap="eyebrow"]');
      eyebrows.forEach((el) => {
        gsap.fromTo(
          el,
          { x: -34, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 96%',
              end: 'top 66%',
              scrub: 1.35,
            },
          }
        );
      });

      const serviceNums = gsap.utils.toArray<HTMLElement>('[data-gsap="service-num"]');
      serviceNums.forEach((el) => {
        gsap.fromTo(
          el,
          { x: -28, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 96%',
              end: 'top 66%',
              scrub: 1.35,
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
            scrollTrigger: {
              trigger: el,
              start: 'top 95%',
              end: 'top 64%',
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
          { yPercent: 112, opacity: 0.05 },
          {
            yPercent: 0,
            opacity: 1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: triggerEl,
              start: 'top 96%',
              end: 'top 62%',
              scrub: 1.45,
            },
          }
        );
      });

      const paragraphs = gsap.utils.toArray<HTMLElement>('[data-gsap="para"]');
      paragraphs.forEach((el) => {
        gsap.fromTo(
          el,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 97%',
              end: 'top 66%',
              scrub: 1.4,
            },
          }
        );
      });

      const bullets = gsap.utils.toArray<HTMLElement>('[data-gsap="bullet"]');
      bullets.forEach((el) => {
        gsap.fromTo(
          el,
          { x: -30, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 97%',
              end: 'top 68%',
              scrub: 1.35,
            },
          }
        );
      });

      // =====================================================================
      // 3. DIRECTIONAL SCROLL-SCRUBBED IMAGE & VIDEO REVEALS + ZOOM
      // =====================================================================
      const mediaReveals = gsap.utils.toArray<HTMLElement>('[data-gsap="media-reveal"]');
      mediaReveals.forEach((wrapper) => {
        const dir = wrapper.dataset.revealDir || 'up';
        const fromClip = CLIP_DIRECTIONS[dir] || CLIP_DIRECTIONS.up;
        const toClip =
          dir === 'diagonal'
            ? 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)'
            : 'inset(0% 0% 0% 0%)';
        const innerMedia = wrapper.querySelector<HTMLElement>('img, video');

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: wrapper,
            start: 'top 96%',
            end: 'top 46%',
            scrub: 1.6,
          },
        });

        tl.fromTo(
          wrapper,
          { clipPath: fromClip, opacity: 0.25 },
          {
            clipPath: toClip,
            opacity: 1,
            ease: 'power2.out',
          },
          0
        );

        if (innerMedia) {
          tl.fromTo(
            innerMedia,
            { scale: 1.16 },
            {
              scale: 1.0,
              ease: 'power2.out',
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
          const speed = Number(el.dataset.parallaxSpeed || '32');
          gsap.fromTo(
            el,
            { y: -speed * 0.55 },
            {
              y: speed * 0.55,
              ease: 'none',
              scrollTrigger: {
                trigger: el,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 2.0,
              },
            }
          );
        });
      });

      // =====================================================================
      // 5. PAGE-SPECIFIC SCROLL-SCRUBBED CHOREOGRAPHY
      // =====================================================================

      if (currentPage === 'home') {
        // Home Services Preview: 5 tilted cards scrubbing individually with alternating glide
        const homeCards = gsap.utils.toArray<HTMLElement>('[data-gsap="home-service-card"]');
        homeCards.forEach((card, i) => {
          const fromY = i % 2 === 0 ? 78 : -48;
          const img = card.querySelector('img');
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: card,
              start: `top ${98 - i * 1.5}%`,
              end: `top ${52 - i * 1.5}%`,
              scrub: 1.55,
            },
          });

          tl.fromTo(
            card,
            { y: fromY, opacity: 0, scale: 0.9 },
            { y: 0, opacity: 1, scale: 1, ease: 'power2.out' },
            0
          );

          if (img) {
            tl.fromTo(
              img,
              { scale: 1.18 },
              { scale: 1.0, ease: 'power2.out' },
              0
            );
          }
        });

        // Home Reviews Dark Rounded Card scrubbed entrance
        const reviewBanner = root.querySelector<HTMLElement>('[data-gsap="reviews-banner"]');
        if (reviewBanner) {
          gsap.fromTo(
            reviewBanner,
            { y: 54, scale: 0.94, opacity: 0.15 },
            {
              y: 0,
              scale: 1,
              opacity: 1,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: reviewBanner,
                start: 'top 96%',
                end: 'top 56%',
                scrub: 1.55,
              },
            }
          );
        }
      }

      if (currentPage === 'services') {
        // -------------------------------------------------------------------
        // A. 5-COLUMN SERVICES STRIP (Sits right below the 90vh hero so every
        //    column's number, heading, description & 4K image animate with scroll)
        // -------------------------------------------------------------------
        const stripCols = gsap.utils.toArray<HTMLElement>('[data-gsap="service-strip-col"]');
        stripCols.forEach((col, i) => {
          const num = col.querySelector<HTMLElement>('[data-gsap="strip-num"]');
          const heading = col.querySelector<HTMLElement>('h3');
          const desc = col.querySelector<HTMLElement>('p');
          const imgWrap = col.querySelector<HTMLElement>('[data-gsap="strip-img-wrap"]');
          const img = col.querySelector<HTMLElement>('img');

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: col,
              start: `top ${97 - i * 2}%`,
              end: `top ${42 - i * 2}%`,
              scrub: 1.5,
            },
          });

          if (num) {
            tl.fromTo(num, { y: -24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'power2.out' }, 0);
          }
          if (heading) {
            tl.fromTo(heading, { y: 34, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'power2.out' }, 0.12);
          }
          if (desc) {
            tl.fromTo(desc, { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'power2.out' }, 0.24);
          }
          if (imgWrap) {
            tl.fromTo(
              imgWrap,
              { clipPath: 'inset(100% 0% 0% 0%)', opacity: 0.3 },
              { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, duration: 0.65, ease: 'power2.out' },
              0.2
            );
          }
          if (img) {
            tl.fromTo(img, { scale: 1.18 }, { scale: 1.0, duration: 0.75, ease: 'power2.out' }, 0.2);
          }
        });

        // -------------------------------------------------------------------
        // B. ALL 5 SERVICE SHOWCASES (01, 02, 03, 04, 05) — IDENTICAL SMOOTH
        //    PINNED SCROLL-SCRUBBED CHOREOGRAPHY ON DESKTOP (LIKE SERVICE 02)
        // -------------------------------------------------------------------
        const pinnedServices = gsap.utils.toArray<HTMLElement>('[data-gsap="pinned-service"]');

        // Desktop: 2-phase silky approach + center-pinned cinematic showcase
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

            const fromClip = side === 'left' ? CLIP_DIRECTIONS.left : CLIP_DIRECTIONS.right;
            const startX = side === 'left' ? -4 : 4;
            const endX = side === 'left' ? 2.5 : -2.5;

            // Phase 1: Smooth Approach Scrub (as section enters viewport toward center)
            const approachTl = gsap.timeline({
              scrollTrigger: {
                trigger: section,
                start: 'top 94%',
                end: 'center center',
                scrub: 1.45,
              },
            });

            if (visualWrap) {
              approachTl.fromTo(
                visualWrap,
                { clipPath: fromClip, opacity: 0.25 },
                { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, ease: 'power2.out', duration: 0.9 },
                0
              );
            }

            if (num) {
              approachTl.fromTo(
                num,
                { x: -26, opacity: 0 },
                { x: 0, opacity: 1, ease: 'power2.out', duration: 0.45 },
                0.05
              );
            }

            if (rule) {
              approachTl.fromTo(
                rule,
                { scaleX: 0, transformOrigin: 'left center' },
                { scaleX: 1, ease: 'power2.out', duration: 0.55 },
                0.15
              );
            }

            if (lines.length) {
              approachTl.fromTo(
                lines,
                { yPercent: 112, opacity: 0.05 },
                { yPercent: 0, opacity: 1, stagger: 0.14, ease: 'power3.out', duration: 0.65 },
                0.15
              );
            }

            // Phase 2: Pinned Cinematic Showcase Scrub (identical smoothness across all 5 services)
            const pinTl = gsap.timeline({
              scrollTrigger: {
                trigger: section,
                start: 'center center',
                end: '+=68%',
                pin: true,
                pinSpacing: true,
                scrub: 1.6,
                anticipatePin: 1,
              },
            });

            if (visualImg) {
              pinTl.fromTo(
                visualImg,
                { scale: 1.1, xPercent: startX },
                { scale: 1.0, xPercent: endX, ease: 'none', duration: 1 },
                0
              );
            }

            if (copies.length) {
              pinTl.fromTo(
                copies,
                { y: 34, opacity: 0.18 },
                { y: 0, opacity: 1, stagger: 0.18, ease: 'power2.out', duration: 0.55 },
                0.04
              );
            }

            if (items.length) {
              pinTl.fromTo(
                items,
                { x: side === 'left' ? 30 : -26, opacity: 0.12 },
                { x: 0, opacity: 1, stagger: 0.16, ease: 'power2.out', duration: 0.55 },
                0.28
              );
            }
          });
        });

        // Mobile / Tablet (< 1024px): Smooth individual scroll-scrubbed reveals without pinning
        mm.add('(max-width: 1023px)', () => {
          pinnedServices.forEach((section) => {
            const side = section.dataset.visualSide || 'right';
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
                  trigger: visualWrap,
                  start: 'top 95%',
                  end: 'top 48%',
                  scrub: 1.4,
                },
              });
              vTl.fromTo(
                visualWrap,
                { clipPath: side === 'left' ? CLIP_DIRECTIONS.left : CLIP_DIRECTIONS.right, opacity: 0.25 },
                { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, ease: 'power2.out' },
                0
              );
              if (visualImg) {
                vTl.fromTo(visualImg, { scale: 1.14 }, { scale: 1.0, ease: 'power2.out' }, 0);
              }
            }

            if (num) {
              gsap.fromTo(
                num,
                { x: -24, opacity: 0 },
                {
                  x: 0,
                  opacity: 1,
                  scrollTrigger: { trigger: num, start: 'top 95%', end: 'top 68%', scrub: 1.3 },
                }
              );
            }

            if (rule) {
              gsap.fromTo(
                rule,
                { scaleX: 0, transformOrigin: 'left center' },
                {
                  scaleX: 1,
                  scrollTrigger: { trigger: rule, start: 'top 95%', end: 'top 66%', scrub: 1.3 },
                }
              );
            }

            lines.forEach((line) => {
              gsap.fromTo(
                line,
                { yPercent: 112, opacity: 0.05 },
                {
                  yPercent: 0,
                  opacity: 1,
                  scrollTrigger: { trigger: line.parentElement || line, start: 'top 95%', end: 'top 62%', scrub: 1.35 },
                }
              );
            });

            copies.forEach((copy) => {
              gsap.fromTo(
                copy,
                { y: 34, opacity: 0 },
                {
                  y: 0,
                  opacity: 1,
                  scrollTrigger: { trigger: copy, start: 'top 96%', end: 'top 66%', scrub: 1.35 },
                }
              );
            });

            items.forEach((item) => {
              gsap.fromTo(
                item,
                { y: 24, opacity: 0 },
                {
                  y: 0,
                  opacity: 1,
                  scrollTrigger: { trigger: item, start: 'top 96%', end: 'top 70%', scrub: 1.3 },
                }
              );
            });
          });
        });

        // Bottom CTA diagonal lime lines draw smoothly with scroll
        const ctaSlashes = gsap.utils.toArray<HTMLElement>('[data-gsap="cta-slash"]');
        ctaSlashes.forEach((slash, idx) => {
          gsap.fromTo(
            slash,
            { scaleY: 0, transformOrigin: 'top center' },
            {
              scaleY: 1,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: slash.closest('section'),
                start: `top ${95 - idx * 4}%`,
                end: 'top 52%',
                scrub: 1.45,
              },
            }
          );
        });
      }

      if (currentPage === 'gallery') {
        // Gallery 6-Card Grid: individual scroll-scrubbed clip-path + image zoom + text glide
        const cardMedias = gsap.utils.toArray<HTMLElement>('[data-gsap="gallery-card-media"]');
        cardMedias.forEach((wrap) => {
          const dir = wrap.dataset.revealDir || 'up';
          const fromClip = CLIP_DIRECTIONS[dir] || CLIP_DIRECTIONS.up;
          const img = wrap.querySelector<HTMLElement>('img');

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: wrap,
              start: 'top 96%',
              end: 'top 52%',
              scrub: 1.45,
            },
          });

          tl.fromTo(
            wrap,
            { clipPath: fromClip, opacity: 0.25 },
            { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, ease: 'power2.out' },
            0
          );

          if (img) {
            tl.fromTo(img, { scale: 1.15 }, { scale: 1.0, ease: 'power2.out' }, 0);
          }
        });

        const cardTexts = gsap.utils.toArray<HTMLElement>('[data-gsap="gallery-card-text"]');
        cardTexts.forEach((el) => {
          gsap.fromTo(
            el,
            { y: 22, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: el.closest('.group') || el,
                start: 'top 92%',
                end: 'top 56%',
                scrub: 1.35,
              },
            }
          );
        });

        // Scroll-Scrubbed Count-Up Metrics (500+, 100%, 5+)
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
              end: 'top 54%',
              scrub: 1.5,
            },
            onUpdate: () => {
              counter.textContent = `${Math.round(obj.val)}${suffix}`;
            },
          });
        });

        // Floating architectural lime corner squares subtle opposing parallax
        mm.add('(min-width: 768px)', () => {
          const accentSq = gsap.utils.toArray<HTMLElement>('[data-gsap="floating-accent"]');
          accentSq.forEach((sq, idx) => {
            gsap.to(sq, {
              y: idx % 2 === 0 ? -28 : 28,
              ease: 'none',
              scrollTrigger: {
                trigger: sq.closest('section'),
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1.85,
              },
            });
          });
        });
      }

      if (currentPage === 'contact') {
        // Contact details rows individually scrubbed with scroll
        const detailRows = gsap.utils.toArray<HTMLElement>('[data-gsap="contact-detail"]');
        detailRows.forEach((row) => {
          gsap.fromTo(
            row,
            { x: -34, opacity: 0 },
            {
              x: 0,
              opacity: 1,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: row,
                start: 'top 96%',
                end: 'top 66%',
                scrub: 1.35,
              },
            }
          );
        });

        // Contact Form Fields individually scrubbed with scroll
        const formFields = gsap.utils.toArray<HTMLElement>('[data-gsap="form-field"]');
        formFields.forEach((field) => {
          gsap.fromTo(
            field,
            { y: 34, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: field,
                start: 'top 97%',
                end: 'top 70%',
                scrub: 1.35,
              },
            }
          );
        });

        // Diagonal neon-lime workshop accent border scrubbed with scroll
        const workshopLine = root.querySelector<HTMLElement>('[data-gsap="workshop-lime-line"]');
        if (workshopLine) {
          gsap.fromTo(
            workshopLine,
            { opacity: 0, yPercent: -26 },
            {
              opacity: 1,
              yPercent: 0,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: '#drop-message',
                start: 'top 92%',
                end: 'top 46%',
                scrub: 1.5,
              },
            }
          );
        }
      }

      // =====================================================================
      // 6. SHARED FOOTER SCROLL-SCRUBBED STAGGER + SILHOUETTE
      //    Scrubs cleanly to 100% visibility right at page bottom, reverses up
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
            scrub: 1.25,
          },
        });

        if (footerCols.length) {
          footerTl.fromTo(
            footerCols,
            { y: 36, opacity: 0 },
            { y: 0, opacity: 1, stagger: 0.14, ease: 'power2.out', duration: 0.7 },
            0
          );
        }

        if (footerCar) {
          footerTl.fromTo(
            footerCar,
            { xPercent: 16, opacity: 0 },
            { xPercent: 0, opacity: 1, ease: 'power2.out', duration: 0.9 },
            0.08
          );
        }
      }
    }, root);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(settleTimer);
      ctx.revert();
    };
  }, [containerRef, currentPage, refreshKey]);
}
