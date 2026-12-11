import React, { useEffect, useRef, type RefObject } from 'react';

interface ParallaxNode {
  el: HTMLElement;
  depthX: number;
  depthY: number;
  baseScale: number;
  tilt: number;
}

/**
 * Interactive inertial mouse-parallax camera drift for the Home page.
 *
 * - Smoothly shifts background media, cards, and foreground typography in
 *   multi-plane depth as the user moves their pointer across the viewport.
 * - Uses a demand-driven requestAnimationFrame loop that automatically rests
 *   at 0% CPU when the pointer stops moving.
 * - Automatically disabled on touch devices and when prefers-reduced-motion is active.
 * - Designed to sit on dedicated wrapper elements separate from GSAP ScrollTrigger
 *   targets so mouse drift and scroll choreography compose cleanly with zero conflicts.
 */
export function useHomeMouseParallax(
  containerRef: RefObject<HTMLElement | null>,
  enabled: boolean
) {
  useEffect(() => {
    if (!enabled) return;

    const container = containerRef.current;
    if (!container) return;

    const pointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!pointerQuery.matches || reducedQuery.matches) return;

    const nodes: ParallaxNode[] = [];
    const elements = container.querySelectorAll<HTMLElement>('[data-mouse-depth]');

    elements.forEach((el) => {
      const depth = parseFloat(el.dataset.mouseDepth || '0');
      const depthYAttr = el.dataset.mouseDepthY;
      const depthY = depthYAttr !== undefined ? parseFloat(depthYAttr) : depth * 0.65;
      const baseScale = parseFloat(el.dataset.mouseScale || '1');
      const tilt = parseFloat(el.dataset.mouseTilt || '0');

      nodes.push({ el, depthX: depth, depthY, baseScale, tilt });

      if (baseScale !== 1) {
        el.style.transform = `translate3d(0px, 0px, 0px) scale(${baseScale})`;
      }
    });

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId: number | null = null;
    const lerp = 0.075;

    const applyTransforms = (nx: number, ny: number) => {
      for (let i = 0; i < nodes.length; i++) {
        const { el, depthX, depthY, baseScale, tilt } = nodes[i];
        const tx = (nx * depthX).toFixed(2);
        const ty = (ny * depthY).toFixed(2);

        if (tilt !== 0) {
          const rx = (-ny * tilt).toFixed(2);
          const ry = (nx * tilt).toFixed(2);
          el.style.transform = `perspective(1200px) translate3d(${tx}px, ${ty}px, 0px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${baseScale})`;
        } else if (baseScale !== 1) {
          el.style.transform = `translate3d(${tx}px, ${ty}px, 0px) scale(${baseScale})`;
        } else {
          el.style.transform = `translate3d(${tx}px, ${ty}px, 0px)`;
        }
      }
    };

    const tick = () => {
      currentX += (targetX - currentX) * lerp;
      currentY += (targetY - currentY) * lerp;

      applyTransforms(currentX, currentY);

      if (
        Math.abs(targetX - currentX) > 0.0005 ||
        Math.abs(targetY - currentY) > 0.0005
      ) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        currentX = targetX;
        currentY = targetY;
        applyTransforms(currentX, currentY);
        rafId = null;
      }
    };

    const startLoop = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetX = Math.max(-1, Math.min(1, nx));
      targetY = Math.max(-1, Math.min(1, ny));
      startLoop();
    };

    const handlePointerLeave = () => {
      targetX = 0;
      targetY = 0;
      startLoop();
    };

    container.addEventListener('pointermove', handlePointerMove, { passive: true });
    container.addEventListener('pointerleave', handlePointerLeave);
    window.addEventListener('blur', handlePointerLeave);

    return () => {
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('blur', handlePointerLeave);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      nodes.forEach(({ el }) => {
        el.style.transform = '';
      });
    };
  }, [containerRef, enabled]);
}

interface HeroMouseStageProps {
  as?: 'section' | 'div';
  id?: string;
  children: React.ReactNode;
  className?: string;
}

export function HeroMouseStage({
  as = 'section',
  id,
  children,
  className = '',
}: HeroMouseStageProps) {
  const stageRef = useRef<HTMLElement>(null);
  useHomeMouseParallax(stageRef, true);

  return React.createElement(as, { ref: stageRef, id, className }, children);
}

export const HomeMouseStage = HeroMouseStage;
