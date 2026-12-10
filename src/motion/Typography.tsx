import React, { useRef, useState } from 'react';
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
}: CharHeroRevealProps) {
  const prefersReduced = useReducedMotion();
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
                      className="inline-block will-change-transform"
                      initial={prefersReduced ? false : { y: '112%', opacity: 0.001 }}
                      animate={{ y: '0%', opacity: 1 }}
                      transition={{
                        duration: 1.05,
                        delay: delay + currentIdx * (stagger * 1.2),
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
                    className="inline-block text-[#9AD519] will-change-transform"
                    initial={prefersReduced ? false : { y: '112%', scale: 0.6, opacity: 0 }}
                    animate={{ y: '0%', scale: 1, opacity: 1 }}
                    transition={{
                      duration: 0.9,
                      delay: delay + runningCharIndex * (stagger * 1.2) + 0.06,
                      ease: AUTO_EASE,
                    }}
                  >
                    .
                  </motion.span>
                </span>
              )}

              {line.accentSquare && (
                <motion.span
                  className="w-3.5 h-3.5 bg-[#9AD519] inline-block ml-1.5 shrink-0 will-change-transform"
                  initial={prefersReduced ? false : { scale: 0, rotate: -45, opacity: 0 }}
                  animate={{ scale: 1, rotate: 0, opacity: 1 }}
                  transition={{
                    duration: 0.85,
                    delay: delay + runningCharIndex * (stagger * 1.2) + 0.08,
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
}: MaskedLineRevealProps) {
  const prefersReduced = useReducedMotion();
  const Tag = as;

  return (
    <Tag className={className}>
      {lines.map((line, idx) => (
        <span key={idx} className={`block overflow-hidden py-[0.03em] -my-[0.03em] ${line.className ?? ''}`}>
          <motion.span
            className="block will-change-transform"
            initial={prefersReduced ? false : { y: '108%', rotate: 1.2, opacity: 0.001 }}
            animate={immediate ? { y: '0%', rotate: 0, opacity: 1 } : undefined}
            whileInView={!immediate ? { y: '0%', rotate: 0, opacity: 1 } : undefined}
            viewport={!immediate ? { once: false, amount: 0.25 } : undefined}
            transition={{
              duration: 1.15,
              delay: delay + idx * (stagger * 1.25),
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
}: WordStaggerRevealProps) {
  const prefersReduced = useReducedMotion();
  const words = text.split(' ');

  return (
    <p className={className}>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="inline-block overflow-hidden align-bottom mr-[0.28em]">
          <motion.span
            className="inline-block will-change-transform"
            initial={prefersReduced ? false : { y: '105%', opacity: 0 }}
            animate={immediate ? { y: '0%', opacity: 1 } : undefined}
            whileInView={!immediate ? { y: '0%', opacity: 1 } : undefined}
            viewport={!immediate ? { once: false, amount: 0.25 } : undefined}
            transition={{
              duration: 0.95,
              delay: delay + idx * (stagger * 1.2),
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
 * Uses GPU transforms only and preserves the signature tilted geometry.
 */
export function CursorTiltCard({
  children,
  className = '',
  baseRotate = -5.5,
  onClick,
}: CursorTiltCardProps) {
  const prefersReduced = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, hover: false, gx: 50, gy: 50 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || !cardRef.current) return;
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

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onClick={onClick}
      className={className}
      style={{
        transform: tilt.hover
          ? `rotate(${baseRotate + 2}deg) translateY(-8px) perspective(700px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
          : `rotate(${baseRotate}deg)`,
        transition: tilt.hover
          ? 'transform 140ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 220ms ease'
          : 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 280ms ease',
      }}
    >
      {children}
      {/* Subtle neon-lime automotive light sheen responding to cursor */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: tilt.hover ? 1 : 0,
          background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(154, 213, 25, 0.16) 0%, rgba(255, 255, 255, 0.05) 35%, transparent 72%)`,
        }}
        aria-hidden="true"
      />
    </div>
  );
}
