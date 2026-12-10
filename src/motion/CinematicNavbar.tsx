import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ArrowRight, Menu, X } from 'lucide-react';
import { AUTO_EASE } from './Typography';

export type PageId = 'home' | 'services' | 'gallery' | 'contact';

const NAV_ITEMS: Array<{ label: string; href: string; page: PageId }> = [
  { label: 'Home', href: '#home', page: 'home' },
  { label: 'Services', href: '#services', page: 'services' },
  { label: 'Gallery', href: '#gallery', page: 'gallery' },
  { label: 'Contact', href: '#contact', page: 'contact' },
];

interface CinematicNavbarProps {
  currentPage: PageId;
  activeNav: string;
  onNavigate: (label: string, href?: string) => void;
  onOpenQuote: () => void;
  onMobileMenuChange?: (open: boolean) => void;
}

export function CinematicNavbar({
  currentPage,
  activeNav,
  onNavigate,
  onOpenQuote,
  onMobileMenuChange,
}: CinematicNavbarProps) {
  const prefersReduced = useReducedMotion();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);

  const isLightHero = currentPage === 'services';

  useEffect(() => {
    onMobileMenuChange?.(mobileOpen);
  }, [mobileOpen, onMobileMenuChange]);

  const handleLinkClick = (label: string, href: string) => {
    setMobileOpen(false);
    onNavigate(label, href);
  };

  return (
    <>
      <motion.div
        className="absolute top-0 inset-x-0 z-40 w-full px-6 sm:px-10 lg:px-[5vw] pt-5"
        initial={
          prefersReduced
            ? false
            : { clipPath: 'inset(0% 0% 100% 0%)', opacity: 0.001 }
        }
        animate={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
        transition={{ duration: 0.68, ease: AUTO_EASE }}
      >
        <header className="flex items-center justify-between gap-6 sm:gap-8 py-2">
          {/* Zone 1: Brand Wordmark — Horizontal Clip-Path Reveal */}
          <motion.a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('Home', '#home');
            }}
            initial={
              prefersReduced
                ? false
                : { clipPath: 'inset(0% 100% 0% 0%)', x: -12, opacity: 0 }
            }
            animate={{ clipPath: 'inset(0% 0% 0% 0%)', x: 0, opacity: 1 }}
            transition={{ duration: 0.72, delay: 0.14, ease: AUTO_EASE }}
            whileHover={prefersReduced ? undefined : { x: 2 }}
            className={`font-display text-[26px] sm:text-[28px] tracking-[0.03em] whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors duration-300 ${
              isLightHero
                ? 'text-[#141412]'
                : 'text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]'
            }`}
          >
            <span>BAR NUNN CUSTOMS</span>
          </motion.a>

          {/* Zone 2: Desktop Navigation — Staggered Masked Upward Entrance + Dual-Layer Hover Roll + Shared Active Lime Indicator */}
          <nav
            aria-label="Primary navigation"
            onMouseLeave={() => setHoveredNav(null)}
            className={`hidden md:flex items-center gap-7 lg:gap-9 text-[12px] tracking-[0.12em] uppercase font-semibold transition-colors duration-300 ${
              isLightHero
                ? 'text-[#2A2826]'
                : 'text-white/95 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]'
            }`}
          >
            {NAV_ITEMS.map((item, idx) => {
              const isActive = activeNav === item.label;
              const isHovered = hoveredNav === item.label;

              return (
                <div key={item.label} className="relative overflow-visible">
                  <div className="overflow-hidden py-1">
                    <motion.a
                      href={item.href}
                      onClick={(e) => {
                        e.preventDefault();
                        handleLinkClick(item.label, item.href);
                      }}
                      onMouseEnter={() => setHoveredNav(item.label)}
                      initial={prefersReduced ? false : { y: '115%', opacity: 0 }}
                      animate={{ y: '0%', opacity: 1 }}
                      transition={{
                        duration: 0.58,
                        delay: 0.24 + idx * 0.065,
                        ease: AUTO_EASE,
                      }}
                      className={`relative block whitespace-nowrap shrink-0 cursor-pointer pb-1 ${
                        isActive
                          ? isLightHero
                            ? 'text-[#141412] font-bold'
                            : 'text-[#9AD519] font-bold'
                          : ''
                      }`}
                    >
                      {/* Dual-layer sliding text roll on hover */}
                      <span className="relative block overflow-hidden h-[1.25em] leading-[1.25em]">
                        <motion.span
                          className="block will-change-transform"
                          animate={{
                            y: isHovered && !prefersReduced ? '-100%' : '0%',
                          }}
                          transition={{ duration: 0.28, ease: AUTO_EASE }}
                        >
                          {item.label}
                        </motion.span>
                        <motion.span
                          aria-hidden="true"
                          className={`block absolute left-0 top-full will-change-transform ${
                            isLightHero ? 'text-[#141412] font-bold' : 'text-[#9AD519] font-bold'
                          }`}
                          animate={{
                            y: isHovered && !prefersReduced ? '-100%' : '0%',
                          }}
                          transition={{ duration: 0.28, ease: AUTO_EASE }}
                        >
                          {item.label}
                        </motion.span>
                      </span>
                    </motion.a>
                  </div>

                  {/* Persistent Active Neon-Lime Indicator that glides across pages */}
                  {isActive && (
                    <motion.span
                      layoutId="bar-nunn-nav-active-indicator"
                      initial={prefersReduced ? false : { scaleX: 0, originX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{
                        layout: { type: 'spring', stiffness: 360, damping: 30 },
                        scaleX: { duration: 0.5, delay: 0.54, ease: AUTO_EASE },
                      }}
                      className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#9AD519] shadow-[0_0_10px_rgba(154,213,25,0.65)]"
                    />
                  )}

                  {/* Subtle hover hairline when hovering non-active items */}
                  {!isActive && isHovered && !prefersReduced && (
                    <motion.span
                      layoutId="bar-nunn-nav-hover-indicator"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 0.65 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.18 }}
                      className="absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#9AD519]/70"
                    />
                  )}
                </div>
              );
            })}
          </nav>

          {/* Zone 3: Right-Side Primary Action CTA + Mobile Toggle */}
          <div className="flex items-center gap-3 shrink-0">
            <motion.button
              type="button"
              onClick={onOpenQuote}
              initial={prefersReduced ? false : { scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.54, delay: 0.5, ease: AUTO_EASE }}
              whileHover={prefersReduced ? undefined : { scale: 1.03 }}
              whileTap={prefersReduced ? undefined : { scale: 0.96 }}
              className={`group relative overflow-hidden border text-[11px] font-bold tracking-[0.13em] uppercase px-5 py-2.5 inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 transition-colors duration-250 cursor-pointer backdrop-blur-xs shadow-md ${
                isLightHero
                  ? 'border-white/80 bg-[#141412]/85 lg:bg-black/60 text-white hover:border-[#9AD519] hover:text-[#111211]'
                  : 'border-white/80 bg-black/55 text-white hover:border-[#9AD519] hover:text-[#111211]'
              }`}
            >
              {/* Directional neon-lime hover wipe layer */}
              <span
                aria-hidden="true"
                className="absolute inset-0 bg-[#9AD519] -translate-x-[102%] group-hover:translate-x-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              />
              <span className="relative z-10">GET A QUOTE</span>
              <ArrowRight className="relative z-10 w-3.5 h-3.5 stroke-[2.2] transition-transform duration-200 group-hover:translate-x-1" />
            </motion.button>

            {/* Mobile Hamburger Button (shown only on < md) */}
            <motion.button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              initial={prefersReduced ? false : { opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, delay: 0.52, ease: AUTO_EASE }}
              whileTap={prefersReduced ? undefined : { scale: 0.92 }}
              className={`md:hidden w-10 h-10 flex items-center justify-center border cursor-pointer transition-colors ${
                isLightHero
                  ? 'border-[#141412]/30 bg-white/80 text-[#141412]'
                  : 'border-white/50 bg-black/55 text-white'
              }`}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </motion.button>
          </div>
        </header>
      </motion.div>

      {/* Mobile Animated Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            key="mobile-nav-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 md:hidden bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          >
            <motion.aside
              initial={prefersReduced ? { opacity: 0 } : { x: '100%' }}
              animate={{ x: '0%', opacity: 1 }}
              exit={prefersReduced ? { opacity: 0 } : { x: '100%' }}
              transition={{ duration: 0.42, ease: AUTO_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="absolute top-0 right-0 bottom-0 w-[82%] max-w-[340px] bg-[#0B0C0B] text-white border-l border-white/10 p-7 flex flex-col justify-between shadow-2xl"
            >
              {/* Top Neon-Lime Accent Strip */}
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.5, delay: 0.15, ease: AUTO_EASE }}
                className="absolute top-0 left-0 right-0 h-[3px] bg-[#9AD519] origin-left"
              />

              <div>
                <div className="flex items-center justify-between pb-6 border-b border-white/10">
                  <span className="font-display text-[24px] tracking-[0.03em] text-white flex items-center gap-1">
                    <span>BAR NUNN CUSTOMS</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close navigation menu"
                    className="w-9 h-9 border border-white/20 flex items-center justify-center text-white/80 hover:text-[#9AD519] hover:border-[#9AD519] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <nav className="mt-8 flex flex-col gap-3">
                  {NAV_ITEMS.map((item, idx) => {
                    const isActive = activeNav === item.label;
                    return (
                      <div key={item.label} className="overflow-hidden">
                        <motion.a
                          href={item.href}
                          onClick={(e) => {
                            e.preventDefault();
                            handleLinkClick(item.label, item.href);
                          }}
                          initial={prefersReduced ? false : { y: '100%', opacity: 0 }}
                          animate={{ y: '0%', opacity: 1 }}
                          transition={{
                            duration: 0.45,
                            delay: 0.14 + idx * 0.065,
                            ease: AUTO_EASE,
                          }}
                          className={`flex items-center justify-between py-3 border-b border-white/10 font-display text-[36px] leading-none tracking-[0.03em] uppercase transition-colors ${
                            isActive ? 'text-[#9AD519]' : 'text-white hover:text-[#9AD519]'
                          }`}
                        >
                          <span className="flex items-center gap-3">
                            <span className="font-sans-body text-[11px] font-bold tracking-[0.16em] text-white/40">
                              0{idx + 1}
                            </span>
                            <span>{item.label}</span>
                          </span>
                          <ArrowRight
                            className={`w-5 h-5 transition-transform ${
                              isActive ? 'text-[#9AD519] translate-x-0.5' : 'text-white/40'
                            }`}
                          />
                        </motion.a>
                      </div>
                    );
                  })}
                </nav>
              </div>

              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.38, ease: AUTO_EASE }}
                className="pt-6 border-t border-white/10"
              >
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenQuote();
                  }}
                  className="w-full bg-[#9AD519] hover:bg-[#a9e822] text-[#0B0C0B] font-extrabold text-[12px] tracking-[0.14em] uppercase py-3.5 px-6 inline-flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  <span>GET A QUOTE</span>
                  <ArrowRight className="w-4 h-4 stroke-[2.4]" />
                </button>
              </motion.div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
