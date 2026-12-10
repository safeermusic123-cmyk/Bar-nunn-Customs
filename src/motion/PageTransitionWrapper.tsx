import React, { useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { AUTO_EASE } from './Typography';
import { usePageScrollAnimations } from './usePageScrollAnimations';
import type { PageId } from './CinematicNavbar';

interface PageTransitionWrapperProps {
  pageKey: PageId;
  refreshKey?: string;
  onExitComplete?: () => void;
  children: React.ReactNode;
}

/**
 * Inner host that only mounts after AnimatePresence mode="wait" completes the outgoing exit,
 * guaranteeing GSAP ScrollTrigger binds strictly to the active incoming page's DOM.
 */
function ScrollSceneHost({
  pageKey,
  refreshKey,
  children,
}: {
  pageKey: PageId;
  refreshKey?: string;
  children: React.ReactNode;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  usePageScrollAnimations(hostRef, pageKey, refreshKey);

  return (
    <div ref={hostRef} className="relative w-full">
      {children}
    </div>
  );
}

/**
 * Custom automotive masked page transition system:
 * - Outgoing page smoothly lifts & fades out while an architectural obsidian +
 *   neon-lime edge curtain wipes cleanly across the viewport.
 * - Incoming page enters with smooth vertical displacement and layered opacity.
 * - Keeps the page container free of persistent transform/clip-path containing blocks
 *   so GSAP ScrollTrigger pinned sections work flawlessly at 60fps.
 */
export function PageTransitionWrapper({
  pageKey,
  refreshKey,
  onExitComplete,
  children,
}: PageTransitionWrapperProps) {
  const prefersReduced = useReducedMotion();

  return (
    <AnimatePresence mode="wait" onExitComplete={onExitComplete}>
      <motion.div
        key={pageKey}
        initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 20 }}
        animate={{
          opacity: 1,
          y: 0,
          transition: {
            duration: prefersReduced ? 0.2 : 0.56,
            ease: AUTO_EASE,
          },
        }}
        exit={
          prefersReduced
            ? { opacity: 0 }
            : {
                opacity: 0,
                y: -16,
                transition: {
                  duration: 0.26,
                  ease: [0.4, 0, 1, 1],
                },
              }
        }
        className="relative w-full"
      >
        {/* Fast Architectural Masked Curtain Sweep on Page Entry */}
        {!prefersReduced && (
          <motion.div
            aria-hidden="true"
            initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            animate={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            transition={{ duration: 0.56, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-50 pointer-events-none bg-[#090A09] flex items-end"
          >
            <div className="w-full h-[3px] bg-[#9AD519] shadow-[0_0_24px_rgba(154,213,25,0.85)]" />
          </motion.div>
        )}

        <ScrollSceneHost pageKey={pageKey} refreshKey={refreshKey}>
          {children}
        </ScrollSceneHost>
      </motion.div>
    </AnimatePresence>
  );
}
