import React, { useRef, useState, useEffect } from 'react';
import { motion, useReducedMotion } from 'motion/react';

export const AUTO_EASE = [0.22, 1, 0.36, 1] as const;

interface CharHeroRevealProps {
  lines: Array<{
    text: string;
    accentDot?: boolean;
    accentSquare?: boolean;
    className?: string;
  }>;
  className?: string;
  delay?: number;
  stagger?: number;
  ready?: boolean;
}

/**
 * Character-level masked upward reveal specifically crafted for major Hero H1 headlines.
 * Preserves exact line breaks, display font styling, and neon-lime accents.
 */
export function CharHeroReveal({
  lines,
  className = '',
  delay = 0.22,
  stagger = 0.028,
  ready = true,
}: CharHeroRevealProps) {
  const prefersReduced = useReducedMotion();
  const isShown = prefersReduced || ready;
  let runningCharIndex = 0;

  return (
    <h1 className={className}>
      {lines.map((line, lineIdx) => {
        const chars = Array.from(line.text);
        return (
          <span key={`${line.text}-${lineIdx}`} className={`block ${line.className ?? ''}`}>
            <span className="inline-flex flex-wrap items-baseline overflow-hidden py-[0.04em] -my-[0.04em]">
              {chars.map((char, charIdx) => {
                const currentIdx = runningCharIndex++;
                if (char === ' ') {
                  return (
                    <span key={`sp-${lineIdx}-${charIdx}`} className="inline-block w-[0.26em]">
                      &nbsp;
                    </span>
                  );
                }
                return (
                  <span
                    key={`ch-${lineIdx}-${charIdx}`}
                    className="inline-block overflow-hidden align-bottom"
                  >
                    <motion.span
                      className="inline-block"
                      initial={prefersReduced ? false : { y: '112%', opacity: 0.001 }}
                      animate={isShown ? { y: '0%', opacity: 1 } : { y: '112%', opacity: 0.001 }}
                      transition={{
                        duration: 1.0,
                        delay: isShown ? delay + currentIdx * (stagger * 1.15) : 0,
                        ease: AUTO_EASE,
                      }}
                    >
                      {char}
                    </motion.span>
                  </span>
                );
              })}

              {line.accentDot && (
                <span className="inline-block overflow-hidden align-bottom">
                  <motion.span
                    className="inline-block text-[#9AD519]"
                    initial={prefersReduced ? false : { y: '112%', scale: 0.6, opacity: 0 }}
                    animate={
                      isShown
                        ? { y: '0%', scale: 1, opacity: 1 }
                        : { y: '112%', scale: 0.6, opacity: 0 }
                    }
                    transition={{
                      duration: 0.85,
                      delay: isShown ? delay + runningCharIndex * (stagger * 1.15) + 0.06 : 0,
                      ease: AUTO_EASE,
                    }}
                  >
                    .
                  </motion.span>
                </span>
              )}

              {line.accentSquare && (
                <motion.span
                  className="w-3.5 h-3.5 bg-[#9AD519] inline-block ml-1.5 shrink-0"
                  initial={prefersReduced ? false : { scale: 0, rotate: -45, opacity: 0 }}
                  animate={
                    isShown
                      ? { scale: 1, rotate: 0, opacity: 1 }
                      : { scale: 0, rotate: -45, opacity: 0 }
                  }
                  transition={{
                    duration: 0.85,
                    delay: isShown ? delay + runningCharIndex * (stagger * 1.15) + 0.08 : 0,
                    ease: AUTO_EASE,
                  }}
                />
              )}
            </span>
          </span>
        );
      })}
    </h1>
  );
}

interface MaskedLineRevealProps {
  lines: Array<{
    content: React.ReactNode;
    className?: string;
  }>;
  as?: 'h1' | 'h2' | 'p' | 'div';
  className?: string;
  delay?: number;
  stagger?: number;
  immediate?: boolean;
  ready?: boolean;
}

/**
 * Line-by-line clipping mask reveal for Hero titles (Contact, Gallery) and editorial headings.
 */
export function MaskedLineReveal({
  lines,
  as = 'h1',
  className = '',
  delay = 0.2,
  stagger = 0.1,
  immediate = true,
  ready = true,
}: MaskedLineRevealProps) {
  const prefersReduced = useReducedMotion();
  const isShown = prefersReduced || ready;
  const Tag = as;

  return (
    <Tag className={className}>
      {lines.map((line, idx) => (
        <span key={idx} className={`block overflow-hidden py-[0.03em] -my-[0.03em] ${line.className ?? ''}`}>
          <motion.span
            className="block"
            initial={prefersReduced ? false : { y: '108%', rotate: 1.2, opacity: 0.001 }}
            animate={
              immediate
                ? isShown
                  ? { y: '0%', rotate: 0, opacity: 1 }
                  : { y: '108%', rotate: 1.2, opacity: 0.001 }
                : undefined
            }
            whileInView={!immediate ? { y: '0%', rotate: 0, opacity: 1 } : undefined}
            viewport={!immediate ? { once: false, amount: 0.25 } : undefined}
            transition={{
              duration: 1.05,
              delay: immediate && !isShown ? 0 : delay + idx * (stagger * 1.2),
              ease: AUTO_EASE,
            }}
          >
            {line.content}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

interface WordStaggerRevealProps {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  immediate?: boolean;
  ready?: boolean;
}

/**
 * Word-by-word masked vertical reveal for key supporting statements & hero subheadlines.
 */
export function WordStaggerReveal({
  text,
  className = '',
  delay = 0.36,
  stagger = 0.032,
  immediate = true,
  ready = true,
}: WordStaggerRevealProps) {
  const prefersReduced = useReducedMotion();
  const isShown = prefersReduced || ready;
  const words = text.split(' ');

  return (
    <p className={className}>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="inline-block overflow-hidden align-bottom mr-[0.28em]">
          <motion.span
            className="inline-block"
            initial={prefersReduced ? false : { y: '105%', opacity: 0 }}
            animate={
              immediate
                ? isShown
                  ? { y: '0%', opacity: 1 }
                  : { y: '105%', opacity: 0 }
                : undefined
            }
            whileInView={!immediate ? { y: '0%', opacity: 1 } : undefined}
            viewport={!immediate ? { once: false, amount: 0.25 } : undefined}
            transition={{
              duration: 0.9,
              delay: immediate && !isShown ? 0 : delay + idx * (stagger * 1.15),
              ease: AUTO_EASE,
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </p>
  );
}

interface CursorTiltCardProps {
  children: React.ReactNode;
  className?: string;
  baseRotate?: number;
  onClick?: () => void;
}

/**
 * Subtle cursor-reactive card tilt + sheen micro-interaction for service cards.
 * Keeps cards flat and clean on mobile (< 768px) to prevent clipped corners or overlap,
 * and restores the signature tilted geometry on tablet/desktop.
 */
export function CursorTiltCard({
  children,
  className = '',
  baseRotate = -5.5,
  onClick,
}: CursorTiltCardProps) {
  const prefersReduced = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  const [isDesktop, setIsDesktop] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, hover: false, gx: 50, gy: 50 });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 768px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || !isDesktop || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - y) * 7,
      ry: (x - 0.5) * 8,
      hover: true,
      gx: x * 100,
      gy: y * 100,
    });
  };

  const handleLeave = () => {
    setTilt({ rx: 0, ry: 0, hover: false, gx: 50, gy: 50 });
  };

  const restingRotate = isDesktop ? baseRotate : 0;

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onClick={onClick}
      className={className}
      style={{
        transform:
          tilt.hover && isDesktop
            ? `rotate(${restingRotate + 2}deg) translateY(-8px) perspective(700px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
            : `rotate(${restingRotate}deg)`,
        transition: tilt.hover
          ? 'transform 140ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 220ms ease'
          : 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 280ms ease',
      }}
    >
      {children}
      {/* Subtle neon-lime automotive light sheen responding to cursor on desktop */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: tilt.hover && isDesktop ? 1 : 0,
          background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(154, 213, 25, 0.16) 0%, rgba(255, 255, 255, 0.05) 35%, transparent 72%)`,
        }}
        aria-hidden="true"
      />
    </div>
  );
}
