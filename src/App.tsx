/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  ArrowLeft,
  ArrowDown,
  Play,
  X,
  Check,
  MapPin,
  Phone,
  Mail,
  Clock,
  Navigation,
  Plus,
  Minus,
} from 'lucide-react';
import { useSmoothScroll } from './motion/useSmoothScroll';
import { CinematicNavbar, type PageId } from './motion/CinematicNavbar';
import { PageTransitionWrapper } from './motion/PageTransitionWrapper';
import {
  CharHeroReveal,
  MaskedLineReveal,
  WordStaggerReveal,
  CursorTiltCard,
  AUTO_EASE,
} from './motion/Typography';
import { HeroMouseStage } from './motion/useHomeMouseParallax';
import {
  cachedSrc,
  cachedVideoSrc,
  preloadSiteVideos,
  usePreloadSiteImages,
} from './motion/assetCache';

const HERO_VIDEO_BY_PAGE: Record<PageId, string> = {
  home: '/assets/aistudio/Unveiling_wrapped_luxury_car_ab21a9fc_1080p__1__9964036f.mp4',
  services: '/assets/aistudio/Car_accelerating_at_high_speed_53b55d71_1080p_9d6849fe.mp4',
  gallery: '/assets/aistudio/Technicians_installing_car_prote__ed0b6f79_1080p_1321d821.mp4',
  contact: '/assets/aistudio/Painter_spraying_red_car_b67e26ee_1080p_3280571f.mp4',
};

interface ServiceItem {
  id: string;
  title: string;
  image4k: string;
  servicePageImage4k: string;
  tagline: string;
  description: string;
  specs: string[];
  warranty: string;
  turnaround: string;
}

const SERVICES: ServiceItem[] = [
  {
    id: 'vinyl-wraps',
    title: 'Vinyl Wraps',
    image4k: '/src/assets/images/pure_4k_service_vinyl_wraps_1796708056440.jpg',
    servicePageImage4k: '/src/assets/images/exact_4k_service_01_vinyl_car_1796709977321.jpg',
    tagline: 'Full Color Change & Bespoke Finishes',
    description:
      'Complete vehicle color transformations using flagship cast vinyl films in gloss, satin, matte, metallic, and color-shift finishes with zero visible seams.',
    specs: ['3M 2080 & Avery Dennison Supreme', 'Laser-aligned panel edge tucking', '100% reversible paint-safe adhesive'],
    warranty: '5-Year Craftsmanship Warranty',
    turnaround: '3–4 Business Days',
  },
  {
    id: 'ppf',
    title: 'PPF',
    image4k: '/src/assets/images/pure_4k_service_ppf_1796708072709.jpg',
    servicePageImage4k: '/src/assets/images/fixed_4k_service_02_ppf_roll_1796711029414.jpg',
    tagline: 'Self-Healing Paint Protection Film',
    description:
      'Optically clear 8-mil urethane armor that absorbs rock chips, road debris, and scratches while self-healing under ambient heat.',
    specs: ['XPEL Ultimate Plus & Stealth Matte', 'Custom computer-cut pattern fitment', 'Hydrophobic top-coat infused'],
    warranty: '10-Year Manufacturer Warranty',
    turnaround: '2–4 Business Days',
  },
  {
    id: 'custom-graphics',
    title: 'Custom Graphics',
    image4k: '/src/assets/images/pure_4k_service_custom_graphics_1796708068869.jpg',
    servicePageImage4k: '/src/assets/images/exact_4k_service_03_custom_car_1796709982902.jpg',
    tagline: 'Motorsport Liveries & Bespoke Art',
    description:
      'In-house 3D vehicle template design, wide-format 4K latex printing, and multi-layer geometric livery installations tailored to your chassis contours.',
    specs: ['UV-laminated 4K wide-format print', '3D CAD body scan templating', 'Reflective & chrome accent overlays'],
    warranty: '5-Year UV Fade Protection',
    turnaround: '4–6 Business Days',
  },
  {
    id: 'powder-coating',
    title: 'Powder Coating',
    image4k: '/src/assets/images/pure_4k_service_powder_coating_1796708081453.jpg',
    servicePageImage4k: '/src/assets/images/exact_4k_service_04_powder_wheel_1796709982867.jpg',
    tagline: 'High-Temp Wheel & Caliper Finishes',
    description:
      'Complete chemical strip, media blasting, and electrostatic oven-cured powder coating for forged wheels, brake calipers, and exhaust tips.',
    specs: ['400°F thermal oven curing', 'Custom OEM+ brake caliper logos', 'Impact & brake-dust resistant finish'],
    warranty: '4-Year Finish Integrity Guarantee',
    turnaround: '2–3 Business Days',
  },
  {
    id: 'ceramic-coating',
    title: 'Ceramic Coating',
    image4k: '/src/assets/images/pure_4k_service_ceramic_coating_1796708086333.jpg',
    servicePageImage4k: '/src/assets/images/exact_4k_service_05_ceramic_bottle_1796709984020.jpg',
    tagline: '9H Nano-Ceramic Hydrophobic Shield',
    description:
      'Multi-stage paint correction followed by aerospace-grade SiO2 nano-ceramic bonding over paint, vinyl wraps, PPF, glass, and wheel barrels.',
    specs: ['9H hardness chemical resistance', 'Extreme candy-gloss depth & slickness', 'Vinyl & matte-wrap safe formulas'],
    warranty: '5-Year Hydrophobic Warranty',
    turnaround: '1–2 Business Days',
  },
];

interface ReviewItem {
  id: number;
  name: string;
  vehicle: string;
  quote: string;
  avatar: string;
  carImg4k: string;
}

const REVIEWS: ReviewItem[] = [
  {
    id: 1,
    name: 'Ahmad Raza',
    vehicle: 'BMW M4 Owner',
    quote:
      '"Bar Nunn Customs completely transformed my car. The quality is unreal and the team is super professional!"',
    avatar: '/src/assets/images/pure_4k_avatar_ahmad_1796708065580.jpg',
    carImg4k: '/src/assets/images/home_4k_reviews_rear_car_1796711031688.jpg',
  },
  {
    id: 2,
    name: 'Marcus Vance',
    vehicle: 'Porsche 911 GT3 Owner',
    quote:
      '"Every edge is tucked like factory paint. Their two-tone lime and gloss black PPF package turned heads at every track day."',
    avatar: '/src/assets/images/pure_4k_avatar_ahmad_1796708065580.jpg',
    carImg4k: '/src/assets/images/home_4k_reviews_rear_car_1796711031688.jpg',
  },
  {
    id: 3,
    name: 'Daniel K.',
    vehicle: 'Audi RS6 Avant Owner',
    quote:
      '"Flawless ceramic coating and custom forged wheel powder coating. Months later, road grime rinses right off with water."',
    avatar: '/src/assets/images/pure_4k_avatar_ahmad_1796708065580.jpg',
    carImg4k: '/src/assets/images/home_4k_reviews_rear_car_1796711031688.jpg',
  },
];

const GALLERY_PROJECTS = [
  {
    id: 'full-wrap-m4',
    title: 'FULL WRAP',
    subtitle: 'BMW M4',
    category: 'WRAPS',
    duration: '0:45',
    image4k: '/src/assets/images/gallery_card_01_bmw_m4_black_4k_1796800669902.jpg',
  },
  {
    id: 'ppf-install',
    title: 'PPF INSTALLATION',
    subtitle: 'PAINT PROTECTION FILM',
    category: 'PPF',
    duration: '0:32',
    image4k: '/src/assets/images/services_col_02_ppf_v2_4k_1796733577971.jpg',
  },
  {
    id: 'custom-graphics-m3',
    title: 'CUSTOM GRAPHICS',
    subtitle: 'BMW M3',
    category: 'GRAPHICS',
    duration: '0:40',
    image4k: '/src/assets/images/gallery_card_03_bmw_m3_graphics_4k_1796800672846.jpg',
  },
  {
    id: 'powder-coating-wheels',
    title: 'POWDER COATING',
    subtitle: 'CUSTOM WHEELS',
    category: 'POWDER COATING',
    duration: '0:28',
    image4k: '/src/assets/images/services_col_04_powder_v2_4k_1796733579193.jpg',
  },
  {
    id: 'ceramic-coating-shine',
    title: 'CERAMIC COATING',
    subtitle: 'LONG LASTING SHINE',
    category: 'CERAMIC COATING',
    duration: '0:30',
    image4k: '/src/assets/images/services_col_05_ceramic_v2_4k_1796733577329.jpg',
  },
  {
    id: 'full-wrap-supra',
    title: 'FULL WRAP DESIGN',
    subtitle: 'TOYOTA SUPRA',
    category: 'WRAPS',
    duration: '0:50',
    image4k: '/src/assets/images/gallery_card_06_supra_lime_wrap_4k_1796800675591.jpg',
  },
];

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageId>('home');
  const [activeNav, setActiveNav] = useState<string>('Home');
  const [galleryCategory, setGalleryCategory] = useState<string>('ALL');
  const [reviewIdx, setReviewIdx] = useState<number>(0);
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [quoteModalOpen, setQuoteModalOpen] = useState<boolean>(false);
  const [videoModalOpen, setVideoModalOpen] = useState<boolean>(false);
  const [storyModalOpen, setStoryModalOpen] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [mapZoom, setMapZoom] = useState<number>(1);
  const pendingHashRef = useRef<string | null>(null);

  const isOverlayOpen =
    quoteModalOpen ||
    videoModalOpen ||
    storyModalOpen ||
    Boolean(selectedService) ||
    mobileMenuOpen;

  const { scrollTo } = useSmoothScroll({ paused: isOverlayOpen });
  usePreloadSiteImages();

  // Contact Page Message Form State
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    service: '',
    message: '',
  });
  const [contactSent, setContactSent] = useState(false);

  // Quote Form State
  const [quoteForm, setQuoteForm] = useState({
    name: '',
    phone: '',
    vehicle: '',
    service: 'Vinyl Wraps',
    notes: '',
  });
  const [quoteSubmitted, setQuoteSubmitted] = useState(false);

  const currentReview = REVIEWS[reviewIdx];

  const handlePageExitComplete = useCallback(() => {
    const hash = pendingHashRef.current;
    pendingHashRef.current = null;
    if (hash && hash !== '#home') {
      scrollTo(0, { immediate: true });
      window.setTimeout(() => {
        scrollTo(hash);
      }, 120);
    } else {
      scrollTo(0, { immediate: true });
    }
  }, [scrollTo]);

  // Video-first hero synchronization: let the hero video decode & appear first,
  // then animate the hero headline, copy, and CTA cleanly over the live footage.
  const [heroVideoReady, setHeroVideoReady] = useState(false);
  const [heroTextReady, setHeroTextReady] = useState(false);
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);

  const markHeroVideoReady = useCallback(() => {
    setHeroVideoReady(true);
  }, []);

  useEffect(() => {
    setHeroVideoReady(false);
    setHeroTextReady(false);

    const checkRaf = window.requestAnimationFrame(() => {
      const vid = heroVideoRef.current;
      if (vid && vid.readyState >= 2) {
        setHeroVideoReady(true);
      }
    });

    // Safety fallback so hero text still reveals if a slow network delays video buffering
    const fallbackTimer = window.setTimeout(() => {
      setHeroVideoReady(true);
    }, 1800);

    return () => {
      window.cancelAnimationFrame(checkRaf);
      window.clearTimeout(fallbackTimer);
    };
  }, [currentPage]);

  useEffect(() => {
    if (!heroVideoReady) return;
    preloadSiteVideos(HERO_VIDEO_BY_PAGE[currentPage]);
    const textTimer = window.setTimeout(() => {
      setHeroTextReady(true);
    }, 260);
    return () => window.clearTimeout(textTimer);
  }, [heroVideoReady, currentPage]);

  const handleNavigate = (label: string, sectionHref?: string) => {
    setActiveNav(label);
    let targetPage: PageId = 'home';
    if (label === 'Services') {
      targetPage = 'services';
    } else if (label === 'Gallery') {
      targetPage = 'gallery';
    } else if (label === 'Contact') {
      targetPage = 'contact';
    } else {
      targetPage = 'home';
    }

    if (targetPage === currentPage) {
      if (sectionHref && sectionHref !== '#home') {
        scrollTo(sectionHref);
      } else {
        scrollTo(0);
      }
      return;
    }

    pendingHashRef.current = targetPage === 'home' && sectionHref ? sectionHref : null;
    setCurrentPage(targetPage);
  };

  const handlePrevReview = () => {
    setReviewIdx((prev) => (prev === 0 ? REVIEWS.length - 1 : prev - 1));
  };

  const handleNextReview = () => {
    setReviewIdx((prev) => (prev === REVIEWS.length - 1 ? 0 : prev + 1));
  };

  const handleQuoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quoteForm.name.trim() || !quoteForm.vehicle.trim()) return;
    setQuoteSubmitted(true);
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name.trim() || !contactForm.email.trim()) return;
    setContactSent(true);
  };

  const openQuoteWithService = (serviceTitle?: string) => {
    if (serviceTitle) {
      setQuoteForm((prev) => ({ ...prev, service: serviceTitle }));
    }
    setQuoteSubmitted(false);
    setSelectedService(null);
    setQuoteModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-white text-[#141412] overflow-x-clip relative font-sans-body">
      {/* =====================================================================
          GLOBAL COORDINATED CINEMATIC NAVIGATION BAR (Persists across all 4 pages)
         ===================================================================== */}
      <CinematicNavbar
        currentPage={currentPage}
        activeNav={activeNav}
        onNavigate={handleNavigate}
        onOpenQuote={() => handleNavigate('Contact')}
        onMobileMenuChange={setMobileMenuOpen}
      />

      {/* =====================================================================
          CUSTOM AUTOMOTIVE PAGE TRANSITION & SCROLL CHOREOGRAPHY HOST
         ===================================================================== */}
      <PageTransitionWrapper
        pageKey={currentPage}
        refreshKey={galleryCategory}
        onExitComplete={handlePageExitComplete}
      >
      {/* =====================================================================
          PAGE 1: SERVICES PAGE VIEW (Full-Width Edge-to-Edge Ratio & 4K Visuals)
         ===================================================================== */}
      {currentPage === 'services' ? (
        <div className="relative w-full bg-white overflow-x-clip">
          {/* ---------------------------------------------------------------
              SERVICES PAGE HERO SECTION (Same Height as Home Page Hero, Full-Screen 100% Opacity Video)
             --------------------------------------------------------------- */}
          <HeroMouseStage className="relative w-full overflow-hidden bg-white min-h-[78svh] sm:min-h-[660px] lg:min-h-[clamp(640px,46vw,860px)] flex flex-col justify-between">
            {/* Full-Bleed 1080p Video at 100% Opacity with Mouse Camera Drift */}
            <div className="absolute inset-0 w-full h-full pointer-events-none z-0 select-none overflow-hidden">
              <div
                data-mouse-depth="-38"
                data-mouse-depth-y="-26"
                data-mouse-scale="1.10"
                data-mouse-tilt="1.6"
                className="w-full h-full"
              >
                <video
                  ref={heroVideoRef}
                  data-gsap="hero-video"
                  src={cachedVideoSrc(HERO_VIDEO_BY_PAGE.services)}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="auto"
                  onLoadedData={markHeroVideoReady}
                  onCanPlay={markHeroVideoReady}
                  onPlaying={markHeroVideoReady}
                  className={`w-full h-full object-cover object-center transition-opacity duration-300 block ${
                    heroVideoReady ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </div>
              {/* Soft left directional light scrim so dark hero typography stays razor-sharp against the moving car */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-white/82 via-white/48 to-transparent lg:from-white/55 lg:via-white/20 lg:to-transparent pointer-events-none"
              />
            </div>

            {/* Spacer matching global CinematicNavbar height */}
            <div className="h-[74px] sm:h-[82px] shrink-0" aria-hidden="true" />

            {/* Services Hero Left Content Column */}
            <div
              data-gsap="hero-content"
              className="relative z-10 w-full px-5 sm:px-10 lg:px-[5vw] pt-6 sm:pt-10 lg:pt-12 pb-10 lg:pb-12 my-auto"
            >
              <div
                data-mouse-depth="22"
                data-mouse-depth-y="14"
                data-mouse-tilt="-1.4"
                className="lg:w-[44%] xl:w-[40%]"
              >
                {/* Eyebrow: Lime Square + OUR SERVICES */}
                <motion.div
                  initial={{ x: -16, opacity: 0 }}
                  animate={heroTextReady ? { x: 0, opacity: 1 } : { x: -16, opacity: 0 }}
                  transition={{ duration: 0.52, delay: heroTextReady ? 0.08 : 0, ease: AUTO_EASE }}
                  className="flex items-center gap-2.5 mb-2.5"
                >
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={heroTextReady ? { scale: 1 } : { scale: 0 }}
                    transition={{ duration: 0.4, delay: heroTextReady ? 0.04 : 0, ease: AUTO_EASE }}
                    className="w-2.5 h-2.5 bg-[#9AD519] inline-block shrink-0"
                  />
                  <span className="text-[11.5px] sm:text-[13px] font-bold tracking-[0.2em] sm:tracking-[0.22em] text-[#141412] uppercase">
                    OUR SERVICES
                  </span>
                </motion.div>

                {/* Display Headline: SERVICES — Character-level masked reveal */}
                <CharHeroReveal
                  lines={[{ text: 'SERVICES' }]}
                  ready={heroTextReady}
                  delay={0.14}
                  stagger={0.036}
                  className="font-display text-[56px] sm:text-[96px] lg:text-[118px] xl:text-[132px] leading-[0.86] tracking-[-0.015em] text-[#141412] uppercase"
                />

                {/* Tracked Subheadline — Word-by-word masked reveal */}
                <WordStaggerReveal
                  text="PREMIUM CAR WRAPS, PPF AND CUSTOM COATINGS."
                  ready={heroTextReady}
                  delay={0.34}
                  stagger={0.035}
                  className="mt-3 sm:mt-3.5 text-[11.5px] sm:text-[13px] font-bold tracking-[0.16em] sm:tracking-[0.22em] leading-[1.6] text-[#141412] uppercase max-w-[380px]"
                />

                {/* Body Copy */}
                <motion.p
                  initial={{ y: 18, opacity: 0 }}
                  animate={heroTextReady ? { y: 0, opacity: 1 } : { y: 18, opacity: 0 }}
                  transition={{ duration: 0.65, delay: heroTextReady ? 0.48 : 0, ease: AUTO_EASE }}
                  className="mt-3 text-[13.5px] sm:text-[14.5px] leading-[1.6] text-[#3A3734] max-w-[340px]"
                >
                  From full wraps to ceramic coating, we&apos;ve got you covered with top quality work and unmatched attention to detail.
                </motion.p>

                {/* Circular Down-Arrow CTA: EXPLORE SERVICES */}
                <motion.button
                  type="button"
                  initial={{ y: 16, opacity: 0 }}
                  animate={heroTextReady ? { y: 0, opacity: 1 } : { y: 16, opacity: 0 }}
                  transition={{ duration: 0.55, delay: heroTextReady ? 0.6 : 0, ease: AUTO_EASE }}
                  whileHover={{ x: 3 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() =>
                    scrollTo(window.innerWidth >= 1024 ? '#services-columns-strip' : '#service-01-wraps')
                  }
                  className="mt-6 sm:mt-7 inline-flex items-center gap-3.5 group cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span className="w-10 h-10 sm:w-9 sm:h-9 rounded-full border border-[#141412]/60 group-hover:border-[#141412] group-hover:bg-[#141412] group-hover:text-white flex items-center justify-center transition-colors">
                    <ArrowDown className="w-4 h-4 stroke-[1.8] transition-transform duration-200 group-hover:translate-y-0.5" />
                  </span>
                  <span className="text-[11px] font-bold tracking-[0.16em] text-[#141412] uppercase">
                    EXPLORE SERVICES
                  </span>
                </motion.button>
              </div>
            </div>
          </HeroMouseStage>

          {/* ---------------------------------------------------------------
              5-COLUMN SERVICES STRIP SECTION (01 to 05 with Seamless 4K Visuals)
             --------------------------------------------------------------- */}
          <section
            id="services-columns-strip"
            className="hidden lg:block relative w-full border-t border-b border-[#141412]/12 bg-white"
          >
            <div className="grid grid-cols-5">
              {/* Column 01: FULL & VINYL WRAPS */}
              <div
                data-gsap="service-strip-col"
                className="group relative flex flex-col justify-between bg-white border-b sm:border-r border-[#141412]/12 pt-6 overflow-hidden"
              >
                <div className="px-5 sm:px-6 xl:px-7">
                  <div data-gsap="strip-num" className="flex items-start gap-1">
                    <span className="font-display text-[22px] leading-none text-[#141412]">
                      01
                    </span>
                    <span className="w-1.5 h-[2px] bg-[#9AD519] mt-1 inline-block" />
                  </div>
                  <h3 className="mt-2.5 font-display text-[24px] xl:text-[27px] leading-[0.94] tracking-[0.01em] text-[#141412] uppercase">
                    FULL &amp;
                    <br />
                    VINYL WRAPS
                  </h3>
                  <p className="mt-2 text-[12.5px] leading-[1.45] text-[#3A3734] max-w-[260px] lg:max-w-[190px]">
                    Transform your ride with premium wraps.
                  </p>
                </div>
                <div
                  data-gsap="strip-img-wrap"
                  className="mt-3 w-full h-[230px] sm:h-[280px] lg:h-[310px] xl:h-[360px] flex items-end overflow-hidden"
                >
                  <img
                    src={cachedSrc('/src/assets/images/services_col_01_wraps_new_4k_1796800032977.jpg')}
                    alt="4K front three-quarter satin obsidian black and neon lime-green full vinyl wrapped GT sports coupe"
                    loading="eager"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-bottom select-none block transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                  />
                </div>
              </div>

              {/* Column 02: PPF */}
              <div
                data-gsap="service-strip-col"
                className="group relative flex flex-col justify-between bg-white border-b lg:border-r border-[#141412]/12 pt-6 overflow-hidden"
              >
                <div className="px-5 sm:px-6 xl:px-7">
                  <div data-gsap="strip-num" className="flex items-start gap-1">
                    <span className="font-display text-[22px] leading-none text-[#141412]">
                      02
                    </span>
                    <span className="w-1.5 h-[2px] bg-[#9AD519] mt-1 inline-block" />
                  </div>
                  <h3 className="mt-2.5 font-display text-[24px] xl:text-[27px] leading-[0.94] tracking-[0.01em] text-[#141412] uppercase">
                    PPF
                  </h3>
                  <p className="mt-2 text-[12.5px] leading-[1.45] text-[#3A3734] max-w-[260px] lg:max-w-[190px]">
                    Paint protection for long lasting shine.
                  </p>
                </div>
                <div
                  data-gsap="strip-img-wrap"
                  className="mt-3 w-full h-[230px] sm:h-[280px] lg:h-[310px] xl:h-[360px] flex items-end overflow-hidden"
                >
                  <img
                    src={cachedSrc('/src/assets/images/services_col_02_ppf_v2_4k_1796733577971.jpg')}
                    alt="4K gloss-black sports car hood protected with water-beading Paint Protection Film"
                    loading="eager"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-bottom select-none block transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                  />
                </div>
              </div>

              {/* Column 03: CUSTOM PRINTED WRAPS & GRAPHICS */}
              <div
                data-gsap="service-strip-col"
                className="group relative flex flex-col justify-between bg-[#ECECEE] border-b sm:border-r border-[#141412]/12 pt-6 overflow-hidden"
              >
                <div className="px-5 sm:px-6 xl:px-7">
                  <div data-gsap="strip-num" className="flex items-start gap-1">
                    <span className="font-display text-[22px] leading-none text-[#141412]">
                      03
                    </span>
                    <span className="w-1.5 h-[2px] bg-[#9AD519] mt-1 inline-block" />
                  </div>
                  <h3 className="mt-2.5 font-display text-[23px] xl:text-[25px] leading-[0.94] tracking-[0.01em] text-[#141412] uppercase">
                    CUSTOM
                    <br />
                    PRINTED WRAPS &amp;
                    <br />
                    GRAPHICS
                  </h3>
                  <p className="mt-2 text-[12.5px] leading-[1.45] text-[#3A3734] max-w-[260px] lg:max-w-[195px]">
                    Stand out with unique designs &amp; graphics.
                  </p>
                </div>
                <div
                  data-gsap="strip-img-wrap"
                  className="mt-3 w-full h-[230px] sm:h-[280px] lg:h-[310px] xl:h-[360px] flex items-end overflow-hidden"
                >
                  <img
                    src={cachedSrc('/src/assets/images/services_col_03_graphics_v2_4k_1796733575175.jpg')}
                    alt="4K custom printed vinyl wrap roll featuring black, white, and neon lime geometric livery graphics"
                    loading="eager"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-bottom select-none block transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                  />
                </div>
              </div>

              {/* Column 04: POWDER COATING */}
              <div
                data-gsap="service-strip-col"
                className="group relative flex flex-col justify-between bg-gradient-to-b from-[#969B9F] via-[#8C9196] to-[#83888D] border-b lg:border-r border-[#141412]/12 pt-6 overflow-hidden"
              >
                <div className="px-5 sm:px-6 xl:px-7">
                  <div data-gsap="strip-num" className="flex items-start gap-1">
                    <span className="font-display text-[22px] leading-none text-[#141412]">
                      04
                    </span>
                    <span className="w-1.5 h-[2px] bg-[#9AD519] mt-1 inline-block" />
                  </div>
                  <h3 className="mt-2.5 font-display text-[24px] xl:text-[27px] leading-[0.94] tracking-[0.01em] text-[#141412] uppercase">
                    POWDER
                    <br />
                    COATING
                  </h3>
                  <p className="mt-2 text-[12.5px] leading-[1.45] text-[#141412]/90 max-w-[260px] lg:max-w-[185px]">
                    Durable finish. Bold colours.
                  </p>
                </div>
                <div
                  data-gsap="strip-img-wrap"
                  className="mt-3 w-full h-[230px] sm:h-[280px] lg:h-[310px] xl:h-[360px] flex items-end overflow-hidden"
                >
                  <img
                    src={cachedSrc('/src/assets/images/services_col_04_powder_v2_4k_1796733579193.jpg')}
                    alt="4K gloss-black powder-coated forged alloy wheel with neon lime-green performance brake caliper"
                    loading="eager"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-bottom select-none block transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                  />
                </div>
              </div>

              {/* Column 05: CERAMIC COATING (Dark Studio Charcoal Card) */}
              <div
                data-gsap="service-strip-col"
                className="group relative sm:col-span-2 lg:col-span-1 flex flex-col justify-between bg-[#050605] text-white border-b border-[#141412]/12 pt-6 overflow-hidden"
              >
                <div className="px-5 sm:px-6 xl:px-7">
                  <div data-gsap="strip-num" className="flex items-start gap-1">
                    <span className="font-display text-[22px] leading-none text-white/90">
                      05
                    </span>
                    <span className="w-1.5 h-[2px] bg-[#9AD519] mt-1 inline-block" />
                  </div>
                  <h3 className="mt-2.5 font-display text-[24px] xl:text-[27px] leading-[0.94] tracking-[0.01em] text-white uppercase">
                    CERAMIC
                    <br />
                    COATING
                  </h3>
                  <p className="mt-2 text-[12.5px] leading-[1.45] text-white/75 max-w-[260px] lg:max-w-[190px]">
                    Ultimate protection with a deep gloss.
                  </p>
                </div>
                <div
                  data-gsap="strip-img-wrap"
                  className="mt-3 w-full h-[230px] sm:h-[280px] lg:h-[310px] xl:h-[360px] flex items-end overflow-hidden"
                >
                  <img
                    src={cachedSrc('/src/assets/images/services_col_05_ceramic_v2_4k_1796733577329.jpg')}
                    alt="4K dark studio hydrophobic water-beaded ceramic-coated sports car hood"
                    loading="eager"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-bottom select-none block transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* ---------------------------------------------------------------
              SERVICE 01: FULL & VINYL WRAPS. (Pinned Scroll Showcase)
             --------------------------------------------------------------- */}
          <section
            id="service-01-wraps"
            data-gsap="pinned-service"
            data-visual-side="right"
            className="relative w-full bg-white overflow-hidden lg:min-h-[clamp(520px,38vw,700px)] flex flex-col lg:flex-row lg:items-center border-b border-[#141412]/8 lg:border-b-0"
          >
            {/* Section 01 Left Content Column (Frosted reading panel over vivid background car on mobile, flush-left on desktop) */}
            <div className="relative z-10 w-full px-4 sm:px-8 lg:px-[5vw] pt-28 sm:pt-36 pb-6 lg:py-14">
              <div className="bg-white/90 backdrop-blur-md rounded-2xl p-5 sm:p-7 border border-[#141412]/10 shadow-[0_14px_38px_rgba(0,0,0,0.12)] lg:bg-transparent lg:backdrop-blur-none lg:rounded-none lg:p-0 lg:border-0 lg:shadow-none lg:w-[44%] xl:w-[42%]">
                <div className="flex items-center gap-3 mb-2">
                  <span
                    data-gsap="service-stage-num"
                    className="text-[15px] font-extrabold text-[#141412] tabular-nums inline-block"
                  >
                    01.
                  </span>
                  <span
                    data-gsap="service-stage-rule"
                    className="w-14 h-[1px] bg-[#141412]/25 inline-block"
                  />
                </div>

                <h2 className="font-display text-[46px] sm:text-[72px] lg:text-[76px] xl:text-[88px] leading-[0.87] tracking-[-0.01em] text-[#141412] uppercase">
                  <span className="block overflow-hidden">
                    <span data-gsap="service-stage-line" className="block">
                      FULL &amp;
                    </span>
                  </span>
                  <span className="block overflow-hidden">
                    <span data-gsap="service-stage-line" className="block sm:whitespace-nowrap">
                      VINYL WRAPS<span className="text-[#9AD519]">.</span>
                    </span>
                  </span>
                </h2>

                <p
                  data-gsap="service-stage-copy"
                  className="mt-3.5 text-[12px] sm:text-[13px] font-bold tracking-[0.07em] leading-[1.5] text-[#282624] uppercase max-w-[380px]"
                >
                  TRANSFORM YOUR RIDE WITH PREMIUM VINYL WRAPS.
                </p>

                <p
                  data-gsap="service-stage-copy"
                  className="mt-3.5 text-[13.5px] sm:text-[14px] leading-[1.65] text-[#3A3734] max-w-[440px]"
                >
                  Give your vehicle a complete showroom color transformation without permanently altering its factory finish. We install flagship 3M 2080, Avery Dennison Supreme, and Inozetek cast vinyl films in gloss, satin, matte, metallic, and color-shift finishes.
                </p>

                <p
                  data-gsap="service-stage-copy"
                  className="mt-3 text-[13.5px] sm:text-[14px] leading-[1.65] text-[#3A3734] max-w-[440px]"
                >
                  Every installation begins with a full decontamination wash, clay-bar prep, and careful trim removal so edges tuck seamlessly behind body panels—100% paint-safe and fully reversible.
                </p>

                {/* Vertical Stem List with 4 Lime-Green Triangle Markers */}
                <div className="mt-6 pl-1">
                  <ul className="relative border-l border-[#141412]/30 pl-4 space-y-2.5 text-[10.5px] sm:text-[11px] font-bold tracking-[0.06em] text-[#3A3734] uppercase">
                    {[
                      'BOLD COLORS & SATIN / MATTE / GLOSS FINISHES',
                      'DISASSEMBLED TRIM & SEAMLESS TUCKED EDGES',
                      '100% REVERSIBLE OEM PAINT-SAFE ADHESIVE',
                      '5-YEAR STUDIO CRAFTSMANSHIP WARRANTY',
                    ].map((bullet) => (
                      <li
                        key={bullet}
                        data-gsap="service-stage-item"
                        className="relative flex items-center"
                      >
                        <span
                          className="absolute -left-[19px] w-0 h-0 border-y-[3.5px] border-y-transparent border-l-[5px] border-l-[#9AD519]"
                          aria-hidden="true"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Exact 4K Car Artwork: full-bleed background behind text on mobile, flush-right on desktop */}
            <div
              data-gsap="service-stage-visual"
              className="absolute inset-0 lg:inset-auto lg:top-0 lg:right-0 w-full h-full lg:w-[58%] lg:h-full pointer-events-none z-0 select-none flex items-end justify-end overflow-hidden"
            >
              <img
                src={cachedSrc('/src/assets/images/exact_4k_service_01_vinyl_car_1796709977321.jpg')}
                alt="4K front three-quarter view of lime-green and black geometric vinyl wrapped sports coupe"
                loading="eager"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-[55%_52%] lg:object-contain lg:object-right-bottom blend-white service-01-mask select-none"
              />
            </div>
            {/* Mobile-only gentle bottom-edge blend keeping top artwork 100% vivid */}
            <div
              aria-hidden="true"
              className="lg:hidden absolute inset-0 z-[1] bg-gradient-to-t from-white/65 via-transparent to-transparent pointer-events-none"
            />
          </section>

          {/* ---------------------------------------------------------------
              SERVICE 02: PAINT PROTECTION FILM. (Pinned Scroll Showcase)
             --------------------------------------------------------------- */}
          <section
            data-gsap="pinned-service"
            data-visual-side="left"
            className="relative w-full pt-28 sm:pt-36 pb-6 lg:py-14 overflow-hidden bg-white border-b border-[#141412]/8 lg:border-b-0"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-3.5 lg:gap-0">
              {/* Flush-Left Spotless 4K PPF Roll Visual (background on mobile, 5 cols left on desktop) */}
              <div
                data-gsap="service-stage-visual"
                className="absolute inset-0 z-0 pointer-events-none lg:pointer-events-auto lg:inset-auto lg:order-1 lg:col-span-5 lg:relative pr-0 lg:pr-4 flex items-center overflow-hidden"
              >
                <img
                  src={cachedSrc('/src/assets/images/fixed_4k_service_02_ppf_roll_1796711029414.jpg')}
                  alt="4K crystal-clear Paint Protection Film roll with water droplets and lime-green diagonal band"
                  loading="eager"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full lg:h-auto lg:max-h-[38vw] object-cover object-[40%_40%] lg:object-contain lg:object-left blend-white service-02-mask select-none"
                />
              </div>
              <div
                aria-hidden="true"
                className="lg:hidden absolute inset-0 z-[1] bg-gradient-to-t from-white/65 via-transparent to-transparent pointer-events-none"
              />

              {/* Center Heading & Body Copy (5 cols on desktop for generous text breathing room) */}
              <div className="order-1 lg:order-2 lg:col-span-5 px-4 sm:px-8 lg:px-6 xl:px-10 relative z-10">
                <div className="bg-white/90 backdrop-blur-md rounded-2xl p-5 sm:p-7 border border-[#141412]/10 shadow-[0_14px_38px_rgba(0,0,0,0.12)] lg:bg-transparent lg:backdrop-blur-none lg:rounded-none lg:p-0 lg:border-0 lg:shadow-none">
                <div className="flex items-center gap-3 mb-2">
                  <span
                    data-gsap="service-stage-num"
                    className="text-[15px] font-extrabold text-[#141412] tabular-nums inline-block"
                  >
                    02.
                  </span>
                  <span
                    data-gsap="service-stage-rule"
                    className="w-14 h-[1px] bg-[#141412]/25 inline-block"
                  />
                </div>

                <h2 className="font-display text-[44px] sm:text-[62px] lg:text-[64px] xl:text-[78px] leading-[0.87] tracking-[-0.01em] text-[#141412] uppercase">
                  <span className="block overflow-hidden">
                    <span data-gsap="service-stage-line" className="block">
                      PAINT
                    </span>
                  </span>
                  <span className="block overflow-hidden">
                    <span data-gsap="service-stage-line" className="block">
                      PROTECTION
                    </span>
                  </span>
                  <span className="block overflow-hidden">
                    <span data-gsap="service-stage-line" className="block">
                      FILM<span className="text-[#9AD519]">.</span>
                    </span>
                  </span>
                </h2>

                <p
                  data-gsap="service-stage-copy"
                  className="mt-3.5 text-[12px] sm:text-[13px] font-bold tracking-[0.07em] leading-[1.5] text-[#282624] uppercase max-w-[400px]"
                >
                  KEEP YOUR CAR SAFE FROM SCRATCHES, ROCK CHIPS &amp; ROAD DEBRIS.
                </p>

                <p
                  data-gsap="service-stage-copy"
                  className="mt-3.5 text-[13.5px] sm:text-[14px] leading-[1.65] text-[#3A3734] max-w-[460px]"
                >
                  Our optically clear 8-mil urethane Paint Protection Film creates an invisible, high-impact shield over front bumpers, hoods, fenders, mirrors, and rocker panels—or full-body coverage in gloss or stealth satin.
                </p>

                <p
                  data-gsap="service-stage-copy"
                  className="mt-3 text-[13.5px] sm:text-[14px] leading-[1.65] text-[#3A3734] max-w-[460px]"
                >
                  With an elastomeric self-healing top coat, swirl marks and light scratches vanish automatically with sunlight or warm water. Every kit is precision computer-plotted with zero blade contact on your paint and backed by a 10-year warranty.
                </p>
                </div>
              </div>

              {/* Far-Right Stacked Feature Column (2 cols) */}
              <div className="order-3 lg:col-span-2 px-4 sm:px-8 lg:px-0 lg:pr-[3vw] relative z-10">
                <div className="bg-white/90 backdrop-blur-md rounded-xl p-4 border border-[#141412]/10 shadow-[0_10px_28px_rgba(0,0,0,0.08)] lg:bg-transparent lg:backdrop-blur-none lg:rounded-none lg:p-0 lg:shadow-none lg:border-0 lg:pt-2 lg:border-l lg:border-[#141412]/20 lg:pl-5">
                  <div className="grid grid-cols-3 lg:grid-cols-1 gap-4 lg:gap-6">
                    {/* Self Healing */}
                    <div data-gsap="service-stage-item" className="flex flex-col items-center text-center">
                      <svg className="w-7 h-7 text-[#141412] mb-1.5 shrink-0" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.6">
                        <path d="M14 3 5 7v7c0 6.2 3.8 11.6 9 13 5.2-1.4 9-6.8 9-13V7l-9-4Z" strokeLinejoin="round" />
                        <path d="m10 14.5 2.7 2.7L18.5 11" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <span className="text-[11px] font-bold leading-[1.25] text-[#1E1D1B]">
                        Self Healing
                      </span>
                    </div>

                    {/* Crystal Clear */}
                    <div data-gsap="service-stage-item" className="flex flex-col items-center text-center">
                      <svg className="w-7 h-7 text-[#141412] mb-1.5 shrink-0" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.6">
                        <path d="M6 5h16l4 6-12 13L2 11l4-6Z" strokeLinejoin="round" />
                        <path d="M2 11h24M14 24 9 11l3-6m2 19 5-13-3-6" strokeLinejoin="round" />
                      </svg>
                      <span className="text-[11px] font-bold leading-[1.25] text-[#1E1D1B]">
                        Crystal Clear
                      </span>
                    </div>

                    {/* UV Resistant */}
                    <div data-gsap="service-stage-item" className="flex flex-col items-center text-center">
                      <svg className="w-7 h-7 text-[#141412] mb-1.5 shrink-0" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.6">
                        <circle cx="14" cy="14" r="5" />
                        <path d="M14 3v3M14 22v3M3 14h3M22 14h3M6.2 6.2l2.1 2.1M19.7 19.7l2.1 2.1M21.8 6.2l-2.1 2.1M8.3 19.7l-2.1 2.1" strokeLinecap="round" />
                      </svg>
                      <span className="text-[11px] font-bold leading-[1.25] text-[#1E1D1B]">
                        UV Resistant
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ---------------------------------------------------------------
              SERVICE 03: CUSTOM WRAPS & GRAPHICS. (Pinned Scroll Showcase)
             --------------------------------------------------------------- */}
          <section
            data-gsap="pinned-service"
            data-visual-side="right"
            className="relative w-full pt-28 sm:pt-36 pb-6 lg:py-14 overflow-hidden bg-white border-b border-[#141412]/8 lg:border-b-0"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-0">
              {/* Left Text Column (5 cols on desktop so headline & copy never cramp) */}
              <div className="order-1 lg:col-span-5 px-4 sm:px-8 lg:pl-[5vw] lg:pr-6 relative z-10">
                <div className="bg-white/90 backdrop-blur-md rounded-2xl p-5 sm:p-7 border border-[#141412]/10 shadow-[0_14px_38px_rgba(0,0,0,0.12)] lg:bg-transparent lg:backdrop-blur-none lg:rounded-none lg:p-0 lg:border-0 lg:shadow-none">
                <div className="flex items-center gap-3 mb-2">
                  <span
                    data-gsap="service-stage-num"
                    className="text-[15px] font-extrabold text-[#141412] tabular-nums inline-block"
                  >
                    03.
                  </span>
                  <span
                    data-gsap="service-stage-rule"
                    className="w-14 h-[1px] bg-[#141412]/25 inline-block"
                  />
                </div>

                <h2 className="font-display text-[44px] sm:text-[62px] lg:text-[64px] xl:text-[78px] leading-[0.87] tracking-[-0.01em] text-[#141412] uppercase">
                  <span className="block overflow-hidden">
                    <span data-gsap="service-stage-line" className="block">
                      CUSTOM
                    </span>
                  </span>
                  <span className="block overflow-hidden">
                    <span data-gsap="service-stage-line" className="block">
                      WRAPS &amp;
                    </span>
                  </span>
                  <span className="block overflow-hidden">
                    <span data-gsap="service-stage-line" className="block sm:whitespace-nowrap">
                      GRAPHICS<span className="text-[#9AD519]">.</span>
                    </span>
                  </span>
                </h2>

                <p
                  data-gsap="service-stage-copy"
                  className="mt-3.5 text-[12px] sm:text-[13px] font-bold tracking-[0.07em] leading-[1.5] text-[#282624] uppercase max-w-[400px]"
                >
                  STAND OUT WITH UNIQUE WRAPS AND EYE-CATCHING DESIGNS.
                </p>

                <p
                  data-gsap="service-stage-copy"
                  className="mt-3.5 text-[13.5px] sm:text-[14px] leading-[1.65] text-[#3A3734] max-w-[460px]"
                >
                  Turn any concept into a one-of-one rolling centerpiece. Our in-house designers map your vehicle in 3D so motorsport liveries, geometric camo, chrome accents, and commercial brand graphics flow seamlessly across every crease and vent.
                </p>

                <p
                  data-gsap="service-stage-copy"
                  className="mt-3 text-[13.5px] sm:text-[14px] leading-[1.65] text-[#3A3734] max-w-[460px]"
                >
                  Every panel is printed on wide-format 4K archival latex equipment and sealed with a thick UV-blocking gloss, satin, or matte overlaminate so colors stay razor-sharp through years of sun and highway miles.
                </p>

                {/* Vertical Stem List matching Service 01 typography */}
                <div className="mt-6 pl-1">
                  <ul className="relative border-l border-[#141412]/30 pl-4 space-y-2.5 text-[10.5px] sm:text-[11px] font-bold tracking-[0.06em] text-[#3A3734] uppercase">
                    {[
                      'BESPOKE 3D LIVERY & STREET-ART DESIGN',
                      'COMMERCIAL FLEET & BUSINESS BRANDING',
                      'UV-LAMINATED 4K WIDE-FORMAT PRINT',
                      'REFLECTIVE, METALLIC & CHROME OVERLAYS',
                    ].map((bullet) => (
                      <li
                        key={bullet}
                        data-gsap="service-stage-item"
                        className="relative flex items-center"
                      >
                        <span
                          className="absolute -left-[19px] w-0 h-0 border-y-[3.5px] border-y-transparent border-l-[5px] border-l-[#9AD519]"
                          aria-hidden="true"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                </div>
              </div>

              {/* Flush-Right 4K Custom Graphics Car Visual (background on mobile, 7 cols right on desktop) */}
              <div
                data-gsap="service-stage-visual"
                className="absolute inset-0 z-0 pointer-events-none lg:pointer-events-auto lg:inset-auto lg:order-2 lg:col-span-7 lg:relative flex justify-end overflow-hidden"
              >
                <img
                  src={cachedSrc('/src/assets/images/exact_4k_service_03_custom_car_1796709982902.jpg')}
                  alt="4K sports coupe wrapped in black, white, and lime-green custom street-art graphics with paint splatter"
                  loading="eager"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full lg:h-auto lg:max-h-[40vw] object-cover object-[65%_48%] lg:object-contain lg:object-right blend-white service-03-mask select-none"
                />
              </div>
              <div
                aria-hidden="true"
                className="lg:hidden absolute inset-0 z-[1] bg-gradient-to-t from-white/65 via-transparent to-transparent pointer-events-none"
              />
            </div>
          </section>

          {/* ---------------------------------------------------------------
              SERVICE 04: POWDER COATING. (Pinned Scroll Showcase)
             --------------------------------------------------------------- */}
          <section
            data-gsap="pinned-service"
            data-visual-side="left"
            className="relative w-full pt-28 sm:pt-36 pb-6 lg:py-14 overflow-hidden bg-white border-b border-[#141412]/8 lg:border-b-0"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-3.5 lg:gap-0">
              {/* Flush-Left 4K Forged Wheel on Dark Rocks Visual (background on mobile, 5 cols left on desktop) */}
              <div
                data-gsap="service-stage-visual"
                className="absolute inset-0 z-0 pointer-events-none lg:pointer-events-auto lg:inset-auto lg:order-1 lg:col-span-5 lg:relative pr-0 lg:pr-4 overflow-hidden"
              >
                <img
                  src={cachedSrc('/src/assets/images/exact_4k_service_04_powder_wheel_1796709982867.jpg')}
                  alt="4K gloss-black powder-coated forged wheel with lime-green inner barrel resting on dark rocks"
                  loading="eager"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full lg:h-auto lg:max-h-[38vw] object-cover object-center lg:object-contain lg:object-left blend-white service-04-mask select-none"
                />
              </div>
              <div
                aria-hidden="true"
                className="lg:hidden absolute inset-0 z-[1] bg-gradient-to-t from-white/65 via-transparent to-transparent pointer-events-none"
              />

              {/* Center Heading & Body Copy (5 cols on desktop for generous text breathing room) */}
              <div className="order-1 lg:order-2 lg:col-span-5 px-4 sm:px-8 lg:px-6 xl:px-10 relative z-10">
                <div className="bg-white/90 backdrop-blur-md rounded-2xl p-5 sm:p-7 border border-[#141412]/10 shadow-[0_14px_38px_rgba(0,0,0,0.12)] lg:bg-transparent lg:backdrop-blur-none lg:rounded-none lg:p-0 lg:border-0 lg:shadow-none">
                <div className="flex items-center gap-3 mb-2">
                  <span
                    data-gsap="service-stage-num"
                    className="text-[15px] font-extrabold text-[#141412] tabular-nums inline-block"
                  >
                    04.
                  </span>
                  <span
                    data-gsap="service-stage-rule"
                    className="w-14 h-[1px] bg-[#141412]/25 inline-block"
                  />
                </div>

                <h2 className="font-display text-[44px] sm:text-[62px] lg:text-[64px] xl:text-[78px] leading-[0.87] tracking-[-0.01em] text-[#141412] uppercase">
                  <span className="block overflow-hidden">
                    <span data-gsap="service-stage-line" className="block">
                      POWDER
                    </span>
                  </span>
                  <span className="block overflow-hidden">
                    <span data-gsap="service-stage-line" className="block">
                      COATING<span className="text-[#9AD519]">.</span>
                    </span>
                  </span>
                </h2>

                <p
                  data-gsap="service-stage-copy"
                  className="mt-3.5 text-[12px] sm:text-[13px] font-bold tracking-[0.07em] leading-[1.5] text-[#282624] uppercase max-w-[400px]"
                >
                  DURABLE. STYLISH. LONG LASTING.
                </p>

                <p
                  data-gsap="service-stage-copy"
                  className="mt-3.5 text-[13.5px] sm:text-[14px] leading-[1.65] text-[#3A3734] max-w-[460px]"
                >
                  Upgrade your wheels, brake calipers, exhaust tips, and suspension hardware with an industrial finish far tougher than liquid paint. Each set is dismounted, chemically stripped to bare alloy, media-blasted, and pre-baked.
                </p>

                <p
                  data-gsap="service-stage-copy"
                  className="mt-3 text-[13.5px] sm:text-[14px] leading-[1.65] text-[#3A3734] max-w-[460px]"
                >
                  We electrostatically coat your chosen gloss black, satin bronze, candy metallic, or neon lime finish and thermally cure every piece at 400°F—delivering extreme resistance to brake dust, heat cycles, curb rash, and corrosion.
                </p>
                </div>
              </div>

              {/* Far-Right Stacked Feature Column (2 cols, centered symmetry matching Service 02) */}
              <div className="order-3 lg:col-span-2 px-4 sm:px-8 lg:px-0 lg:pr-[3vw] relative z-10">
                <div className="bg-white/90 backdrop-blur-md rounded-xl p-4 border border-[#141412]/10 shadow-[0_10px_28px_rgba(0,0,0,0.08)] lg:bg-transparent lg:backdrop-blur-none lg:rounded-none lg:p-0 lg:shadow-none lg:border-0 lg:pt-2 lg:border-l lg:border-[#141412]/20 lg:pl-5">
                  <div className="grid grid-cols-3 lg:grid-cols-1 gap-4 lg:gap-6">
                    {/* Wide Color Options */}
                    <div data-gsap="service-stage-item" className="flex flex-col items-center text-center">
                      <svg className="w-7 h-7 text-[#141412] mb-1.5 shrink-0" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.6">
                        <path d="M14 4a10 10 0 0 0-10 10c0 5.5 4.5 10 10 10 1.7 0 3-1.3 3-3 0-.8-.3-1.5-.8-2-.5-.5-.8-1.2-.8-2 0-1.7 1.3-3 3-3h1.6c2.2 0 4-1.8 4-4 0-3.3-4.5-6-10-6Z" />
                        <circle cx="9.5" cy="11.5" r="1.2" fill="currentColor" />
                        <circle cx="13.5" cy="8.5" r="1.2" fill="currentColor" />
                        <circle cx="17.5" cy="10.5" r="1.2" fill="currentColor" />
                      </svg>
                      <span className="text-[11px] font-bold leading-[1.25] text-[#1E1D1B]">
                        Wide Color Options
                      </span>
                    </div>

                    {/* Scratch Resistant */}
                    <div data-gsap="service-stage-item" className="flex flex-col items-center text-center">
                      <svg className="w-7 h-7 text-[#141412] mb-1.5 shrink-0" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.6">
                        <path d="M14 3 5 7v7c0 6.2 3.8 11.6 9 13 5.2-1.4 9-6.8 9-13V7l-9-4Z" strokeLinejoin="round" />
                        <path d="m10 14.5 2.7 2.7L18.5 11" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <span className="text-[11px] font-bold leading-[1.25] text-[#1E1D1B]">
                        Scratch Resistant
                      </span>
                    </div>

                    {/* Premium Finish */}
                    <div data-gsap="service-stage-item" className="flex flex-col items-center text-center">
                      <svg className="w-7 h-7 text-[#141412] mb-1.5 shrink-0" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.6">
                        <path d="m14 4 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.3-6.2 3.3 1.2-6.8-5-4.9 6.9-1L14 4Z" strokeLinejoin="round" />
                      </svg>
                      <span className="text-[11px] font-bold leading-[1.25] text-[#1E1D1B]">
                        Premium Finish
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ---------------------------------------------------------------
              SERVICE 05: CERAMIC COATING. (Pinned Scroll Showcase)
             --------------------------------------------------------------- */}
          <section
            data-gsap="pinned-service"
            data-visual-side="right"
            className="relative w-full pt-28 sm:pt-36 pb-8 lg:pt-14 lg:pb-0 overflow-hidden bg-white"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 items-end gap-6 lg:gap-0">
              {/* Left Heading, Body & 3-Column Bottom Icon Row */}
              <div className="order-1 lg:col-span-5 px-4 sm:px-8 lg:pl-[5vw] lg:pr-4 pb-2 lg:pb-16 relative z-10">
                <div className="bg-white/90 backdrop-blur-md rounded-2xl p-5 sm:p-7 border border-[#141412]/10 shadow-[0_14px_38px_rgba(0,0,0,0.12)] lg:bg-transparent lg:backdrop-blur-none lg:rounded-none lg:p-0 lg:border-0 lg:shadow-none">
                <div className="flex items-center gap-3 mb-2">
                  <span
                    data-gsap="service-stage-num"
                    className="text-[15px] font-extrabold text-[#141412] tabular-nums inline-block"
                  >
                    05.
                  </span>
                  <span
                    data-gsap="service-stage-rule"
                    className="w-14 h-[1px] bg-[#141412]/25 inline-block"
                  />
                </div>

                <h2 className="font-display text-[44px] sm:text-[62px] lg:text-[66px] xl:text-[80px] leading-[0.87] tracking-[-0.01em] text-[#141412] uppercase">
                  <span className="block overflow-hidden">
                    <span data-gsap="service-stage-line" className="block">
                      CERAMIC
                    </span>
                  </span>
                  <span className="block overflow-hidden">
                    <span data-gsap="service-stage-line" className="block">
                      COATING<span className="text-[#9AD519]">.</span>
                    </span>
                  </span>
                </h2>

                <p
                  data-gsap="service-stage-copy"
                  className="mt-3.5 text-[12px] sm:text-[13px] font-bold tracking-[0.07em] leading-[1.5] text-[#282624] uppercase max-w-[380px]"
                >
                  ULTIMATE PROTECTION &amp; LONG-LASTING SHINE.
                </p>

                <p
                  data-gsap="service-stage-copy"
                  className="mt-3.5 text-[13.5px] sm:text-[14px] leading-[1.65] text-[#3A3734] max-w-[460px]"
                >
                  Lock in liquid-mirror depth and effortless wash maintenance with aerospace-grade 9H SiO2 nano-ceramic protection. Before coating, we perform multi-stage machine paint correction to remove swirls, haze, and micro-marring.
                </p>

                <p
                  data-gsap="service-stage-copy"
                  className="mt-3 text-[13.5px] sm:text-[14px] leading-[1.65] text-[#3A3734] max-w-[460px]"
                >
                  Chemically bonded to paint, vinyl wrap, PPF, glass, and wheel barrels, our ceramic shield creates an ultra-slick hydrophobic barrier that forces water, mud, and road salt to sheet straight off while guarding against UV oxidation.
                </p>

                {/* Horizontal 3-Column Icon Row */}
                <div className="mt-7 pt-6 border-t border-[#141412]/20 grid grid-cols-3 divide-x divide-[#141412]/20 max-w-[380px]">
                  {/* Hydrophobic Protection */}
                  <div data-gsap="service-stage-item" className="pr-2 sm:pr-3 flex flex-col items-center text-center">
                    <svg className="w-6 h-6 text-[#141412] mb-1.5 shrink-0" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.6">
                      <path d="M14 3 5 7v7c0 6.2 3.8 11.6 9 13 5.2-1.4 9-6.8 9-13V7l-9-4Z" strokeLinejoin="round" />
                      <path d="m10 14.5 2.7 2.7L18.5 11" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <div className="text-[10.5px] font-bold leading-[1.25] text-[#1E1D1B]">
                      <div>Hydrophobic</div>
                      <div>Protection</div>
                    </div>
                  </div>

                  {/* Deep Gloss Finish */}
                  <div data-gsap="service-stage-item" className="px-2 sm:px-3 flex flex-col items-center text-center">
                    <svg className="w-6 h-6 text-[#141412] mb-1.5 shrink-0" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.6">
                      <path d="M14 4 16 10l6 2-6 2-2 6-2-6-6-2 6-2 2-6ZM21 17l1 3 3 1-3 1-1 3-1-3-3-1 3-1 1-3Z" strokeLinejoin="round" />
                    </svg>
                    <div className="text-[10.5px] font-bold leading-[1.25] text-[#1E1D1B]">
                      <div>Deep Gloss</div>
                      <div>Finish</div>
                    </div>
                  </div>

                  {/* Longer Lifespan */}
                  <div data-gsap="service-stage-item" className="pl-2 sm:pl-3 flex flex-col items-center text-center">
                    <svg className="w-6 h-6 text-[#141412] mb-1.5 shrink-0" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.6">
                      <path d="M8 4h12M8 24h12M9 4v4c0 2.8 2.2 5 5 5s5-2.2 5-5V4M9 24v-4c0-2.8 2.2-5 5-5s5 2.2 5 5v4" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <div className="text-[10.5px] font-bold leading-[1.25] text-[#1E1D1B]">
                      <div>Longer</div>
                      <div>Lifespan</div>
                    </div>
                  </div>
                </div>
                </div>
              </div>

              {/* Flush-Right & Flush-Bottom 4K Ceramic Coating Bottle & Car Hood Visual (background on mobile, 7 cols right on desktop) */}
              <div
                data-gsap="service-stage-visual"
                className="absolute inset-0 z-0 pointer-events-none lg:pointer-events-auto lg:inset-auto lg:order-2 lg:col-span-7 lg:relative flex justify-end items-end overflow-hidden"
              >
                <img
                  src={cachedSrc('/src/assets/images/exact_4k_service_05_ceramic_bottle_1796709984020.jpg')}
                  alt="4K gloss-black Ceramic Coating bottle with water splash and hydrophobic water-beaded sports car hood"
                  loading="eager"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full lg:h-auto lg:max-h-[42vw] object-cover object-[64%_62%] lg:object-contain lg:object-right-bottom blend-white service-05-mask select-none block"
                />
              </div>
              <div
                aria-hidden="true"
                className="lg:hidden absolute inset-0 z-[1] bg-gradient-to-t from-white/65 via-transparent to-transparent pointer-events-none"
              />
            </div>
          </section>

          {/* ---------------------------------------------------------------
              BOTTOM 4K CTA BANNER: "LET'S TRANSFORM YOUR RIDE."
             --------------------------------------------------------------- */}
          <section
            data-gsap="section-reveal"
            className="relative w-full bg-[#090A09] text-white overflow-hidden border-t border-white/10 min-h-[250px] sm:min-h-[300px] lg:min-h-[clamp(280px,23vw,380px)] flex items-center"
          >
            {/* Top-Left Diagonal Neon Lime Slash Lines */}
            <div
              className="absolute top-0 left-0 w-24 h-36 pointer-events-none select-none z-10 overflow-hidden"
              aria-hidden="true"
            >
              <div data-gsap="cta-slash" className="absolute -top-6 left-5 w-[3px] h-36 bg-[#9AD519] rotate-[24deg]" />
              <div data-gsap="cta-slash" className="absolute -top-6 left-11 w-[2px] h-36 bg-[#9AD519]/45 rotate-[24deg]" />
            </div>

            {/* Right-Side 4K Gloss-Black Sports Car Headlight & Front Grille Visual */}
            <div
              data-gsap="media-reveal"
              data-reveal-dir="right"
              className="absolute inset-y-0 right-0 w-full lg:w-[74%] pointer-events-none select-none z-0"
            >
              <img
                src={cachedSrc('/src/assets/images/services_bottom_cta_headlight_4k_1796800667494.jpg')}
                alt="4K dark studio close-up of gloss-black sports car front grille and glowing white LED headlight"
                loading="eager"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-right select-none block"
              />
              <div
                className="absolute inset-0 bg-gradient-to-r from-[#090A09] via-[#090A09]/85 lg:via-[#090A09]/45 to-transparent"
                aria-hidden="true"
              />
            </div>

            {/* Left Content Column */}
            <div className="relative z-10 w-full px-5 sm:px-10 lg:px-[7vw] py-12 sm:py-14">
              <div className="max-w-[540px]">
                <h2 className="text-[20px] sm:text-[30px] lg:text-[34px] font-extrabold tracking-[0.14em] sm:tracking-[0.26em] leading-[1.25] text-white uppercase">
                  <span className="block overflow-hidden">
                    <span data-gsap="mask-line" className="block">
                      LET&apos;S TRANSFORM
                    </span>
                  </span>
                  <span className="block overflow-hidden">
                    <span data-gsap="mask-line" className="inline-flex items-center gap-2">
                      <span>YOUR RIDE</span>
                      <span className="w-2.5 h-2.5 rounded-full bg-[#9AD519] inline-block shrink-0" />
                    </span>
                  </span>
                </h2>

                <p data-gsap="para" className="mt-3 text-[13.5px] sm:text-[15.5px] text-white/80 font-medium">
                  Get in touch today for a free quote.
                </p>

                <div data-gsap="para" className="mt-6">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03, x: 3 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => handleNavigate('Contact')}
                    className="group bg-[#9AD519] hover:bg-[#a9e822] text-[#090A09] font-extrabold text-[11.5px] tracking-[0.14em] uppercase px-8 py-3.5 inline-flex items-center gap-3 cursor-pointer transition-colors"
                    style={{ clipPath: 'polygon(8% 0%, 100% 0%, 92% 100%, 0% 100%)' }}
                  >
                    <span>CONTACT US</span>
                    <ArrowRight className="w-4 h-4 stroke-[2.2] transition-transform duration-200 group-hover:translate-x-1" />
                  </motion.button>
                </div>
              </div>
            </div>
          </section>
        </div>
      ) : currentPage === 'gallery' ? (
        /* ===================================================================
           PAGE 2: GALLERY PAGE VIEW (4K Ultra-Clear Showcase from image_5040cf9d.png)
           =================================================================== */
        <div className="relative w-full bg-white overflow-x-clip">
          {/* ---------------------------------------------------------------
              SECTION 1: GALLERY HERO ("PROJECTS WE'RE PROUD OF.") — FULL SCREEN 100% OPACITY VIDEO
             --------------------------------------------------------------- */}
          <HeroMouseStage className="relative w-full overflow-hidden bg-[#090A09] min-h-[78svh] sm:min-h-[600px] lg:min-h-[clamp(560px,42vw,780px)] flex flex-col justify-between">
            {/* Full-Screen 1080p Studio Video at 100% Opacity with Mouse Camera Drift */}
            <div className="absolute inset-0 w-full h-full pointer-events-none select-none z-0 overflow-hidden">
              <div
                data-mouse-depth="-38"
                data-mouse-depth-y="-26"
                data-mouse-scale="1.10"
                data-mouse-tilt="1.6"
                className="w-full h-full"
              >
                <video
                  ref={heroVideoRef}
                  data-gsap="hero-video"
                  src={cachedVideoSrc(HERO_VIDEO_BY_PAGE.gallery)}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="auto"
                  onLoadedData={markHeroVideoReady}
                  onCanPlay={markHeroVideoReady}
                  onPlaying={markHeroVideoReady}
                  className={`w-full h-full object-cover object-center transition-opacity duration-300 select-none block ${
                    heroVideoReady ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </div>
            </div>

            {/* Spacer matching global CinematicNavbar height */}
            <div className="h-[82px] shrink-0" aria-hidden="true" />

            {/* Gallery Hero Left Content Column over Full-Screen Video */}
            <div
              data-gsap="hero-content"
              className="relative z-10 w-full px-5 sm:px-10 lg:px-[5vw] pt-10 sm:pt-12 pb-12 sm:pb-14 lg:pb-20 my-auto"
            >
              <div
                data-mouse-depth="22"
                data-mouse-depth-y="14"
                data-mouse-tilt="-1.4"
                className="lg:w-[46%] xl:w-[44%]"
              >
                <motion.div
                  initial={{ x: -16, opacity: 0 }}
                  animate={heroTextReady ? { x: 0, opacity: 1 } : { x: -16, opacity: 0 }}
                  transition={{ duration: 0.52, delay: heroTextReady ? 0.08 : 0, ease: AUTO_EASE }}
                  className="flex items-center gap-2.5 mb-2.5"
                >
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={heroTextReady ? { scale: 1 } : { scale: 0 }}
                    transition={{ duration: 0.4, delay: heroTextReady ? 0.04 : 0, ease: AUTO_EASE }}
                    className="w-2.5 h-2.5 bg-[#9AD519] inline-block shrink-0 shadow-[0_0_10px_rgba(154,213,25,0.6)]"
                  />
                  <span className="text-[12px] sm:text-[13px] font-extrabold tracking-[0.22em] text-[#9AD519] uppercase [text-shadow:0_2px_8px_rgba(0,0,0,0.85)]">
                    OUR WORK
                  </span>
                </motion.div>

                <MaskedLineReveal
                  as="h1"
                  ready={heroTextReady}
                  delay={0.14}
                  stagger={0.11}
                  className="font-display text-[46px] sm:text-[84px] lg:text-[102px] xl:text-[116px] leading-[0.86] tracking-[-0.015em] text-white uppercase [text-shadow:0_4px_18px_rgba(0,0,0,0.85)]"
                  lines={[
                    { content: 'PROJECTS' },
                    {
                      content: (
                        <span className="inline-flex items-baseline">
                          <span>WE&apos;RE PROUD OF</span>
                          <span className="w-3 h-3 sm:w-3.5 sm:h-3.5 bg-[#9AD519] inline-block ml-1.5 shrink-0" />
                        </span>
                      ),
                    },
                  ]}
                />

                <WordStaggerReveal
                  text="A GLIMPSE OF OUR LATEST WRAPS, PPF AND CUSTOM DESIGNS."
                  ready={heroTextReady}
                  delay={0.36}
                  stagger={0.032}
                  className="mt-4 text-[11.5px] sm:text-[13px] font-bold tracking-[0.18em] sm:tracking-[0.22em] leading-[1.6] text-white/95 uppercase max-w-[390px] [text-shadow:0_2px_10px_rgba(0,0,0,0.9)]"
                />

                <motion.button
                  type="button"
                  initial={{ y: 16, opacity: 0 }}
                  animate={heroTextReady ? { y: 0, opacity: 1 } : { y: 16, opacity: 0 }}
                  transition={{ duration: 0.55, delay: heroTextReady ? 0.54 : 0, ease: AUTO_EASE }}
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => scrollTo('#gallery-page-grid')}
                  className="mt-6 sm:mt-7 inline-flex items-center gap-3.5 group cursor-pointer whitespace-nowrap shrink-0 w-fit"
                >
                  <span className="w-9 h-9 rounded-full border border-white/75 bg-black/55 group-hover:border-[#9AD519] group-hover:bg-[#9AD519] group-hover:text-[#111211] text-white flex items-center justify-center transition-colors">
                    <ArrowRight className="w-4 h-4 stroke-[1.8] transition-transform duration-200 group-hover:translate-x-0.5" />
                  </span>
                  <span className="text-[11px] font-extrabold tracking-[0.16em] text-white uppercase [text-shadow:0_2px_8px_rgba(0,0,0,0.85)]">
                    EXPLORE OUR WORK
                  </span>
                </motion.button>
              </div>
            </div>
          </HeroMouseStage>

          {/* ---------------------------------------------------------------
              SECTION 2: CATEGORY FILTER BAR + 6-CARD 4K SHOWCASE GRID
             --------------------------------------------------------------- */}
          <section id="gallery-page-grid" className="relative w-full bg-white">
            {/* Category Filter Bar with Shared Animated Active Indicator (all categories visible on mobile) */}
            <div className="w-full bg-[#F3F3F3] border-y border-[#141412]/12 px-3 sm:px-10 lg:px-[5vw] py-3">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-1.5 gap-y-2 sm:gap-4">
                {[
                  'ALL',
                  'WRAPS',
                  'PPF',
                  'GRAPHICS',
                  'POWDER COATING',
                  'CERAMIC COATING',
                ].map((cat, idx, arr) => {
                  const isActive = galleryCategory === cat;
                  return (
                    <React.Fragment key={cat}>
                      <motion.button
                        type="button"
                        whileHover={{ y: -1 }}
                        whileTap={{ scale: 0.96 }}
                        onClick={() => setGalleryCategory(cat)}
                        className={`relative whitespace-nowrap shrink-0 text-[10px] sm:text-[11px] font-bold tracking-[0.11em] sm:tracking-[0.15em] uppercase transition-colors cursor-pointer px-3 sm:px-6 py-2 sm:py-2.5 ${
                          isActive
                            ? 'text-white'
                            : 'text-[#282624] hover:text-[#141412]'
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="gallery-active-filter"
                            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                            className="absolute inset-0 bg-[#111211] border-r-[3px] border-[#9AD519] z-0"
                            style={{ clipPath: 'polygon(10% 0%, 100% 0%, 90% 100%, 0% 100%)' }}
                          />
                        )}
                        <span className="relative z-10">{cat}</span>
                      </motion.button>
                      {idx < arr.length - 1 && (
                        <span className="hidden sm:inline text-[#141412]/25 font-light select-none text-[16px] shrink-0">
                          /
                        </span>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>

            {/* 6-Card 4K Slanted Showcase Grid with Alternating Clip-Path Reveals & Smooth Filter Transitions */}
            <div className="w-full px-4 sm:px-8 lg:px-[2.5vw] pt-5 pb-8 bg-white">
              <motion.div
                layout
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4"
              >
                <AnimatePresence mode="popLayout">
                  {GALLERY_PROJECTS.filter(
                    (item) => galleryCategory === 'ALL' || item.category === galleryCategory
                  ).map((project, idx) => {
                    const dirs = ['up', 'left', 'down', 'right'];
                    const revealDir = dirs[idx % dirs.length];

                    return (
                      <motion.div
                        key={project.id}
                        layout
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.24 } }}
                        transition={{
                          duration: 0.45,
                          ease: AUTO_EASE,
                          layout: { duration: 0.55, ease: AUTO_EASE },
                        }}
                        whileHover={{ y: -4 }}
                        onClick={() => setVideoModalOpen(true)}
                        className="group relative aspect-[16/10] w-full overflow-hidden bg-[#0A0B0A] cursor-pointer select-none shadow-sm hover:shadow-[0_18px_36px_rgba(0,0,0,0.22)] transition-shadow duration-300"
                      >
                        <div
                          data-gsap="gallery-card-media"
                          data-reveal-dir={revealDir}
                          className="w-full h-full overflow-hidden"
                        >
                          <img
                            src={cachedSrc(project.image4k)}
                            alt={`${project.title} - ${project.subtitle}`}
                            loading="eager"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover object-center group-hover:scale-108 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] block"
                          />
                        </div>

                        {/* Subtle Dark Bottom & Vignette Overlay for Crisp Text */}
                        <div
                          className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/15 pointer-events-none"
                          aria-hidden="true"
                        />

                        {/* Centered Circular Play Button */}
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <span className="w-12 h-12 rounded-full bg-black/60 border border-white/80 group-hover:bg-[#9AD519] group-hover:border-[#9AD519] group-hover:text-[#0A0B0A] group-hover:scale-110 text-white flex items-center justify-center transition-all duration-300 shadow-lg">
                            <Play className="w-4 h-4 fill-current ml-0.5" />
                          </span>
                        </div>

                        {/* Bottom-Left Title + Subtitle & Bottom-Right Duration */}
                        <div className="absolute inset-x-0 bottom-0 px-5 pb-4 pt-6 flex items-end justify-between gap-4 pointer-events-none">
                          <div className="transition-transform duration-300 group-hover:-translate-y-0.5">
                            <div
                              data-gsap="gallery-card-text"
                              className="font-display text-[22px] sm:text-[25px] leading-none tracking-[0.03em] text-white uppercase"
                            >
                              {project.title}
                            </div>
                            <div
                              data-gsap="gallery-card-text"
                              className="mt-1 text-[10px] font-bold tracking-[0.14em] text-white/80 group-hover:text-[#9AD519] transition-colors uppercase"
                            >
                              {project.subtitle}
                            </div>
                          </div>
                          <span
                            data-gsap="gallery-card-text"
                            className="text-[11px] font-bold tracking-[0.08em] text-white/90 tabular-nums"
                          >
                            {project.duration}
                          </span>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </motion.div>
            </div>
          </section>

          {/* ---------------------------------------------------------------
              SECTION 3: "OUR WORK IN NUMBERS / QUALITY IN EVERY DETAIL."
             --------------------------------------------------------------- */}
          <section
            data-gsap="section-reveal"
            className="relative w-full bg-white px-5 sm:px-10 lg:px-[5vw] py-10 sm:py-14 lg:py-16 overflow-hidden"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 sm:gap-10 lg:gap-8">
              {/* Left Column: Heading, Stats & GET A QUOTE Button */}
              <div className="lg:col-span-5 z-10">
                <div data-gsap="eyebrow" className="flex items-center gap-2.5 mb-2.5">
                  <span className="w-2.5 h-2.5 bg-[#9AD519] inline-block shrink-0" />
                  <span className="text-[12px] font-bold tracking-[0.18em] text-[#141412] uppercase">
                    OUR WORK IN NUMBERS
                  </span>
                </div>

                <h2 className="font-display text-[44px] sm:text-[74px] xl:text-[90px] leading-[0.86] tracking-[-0.01em] text-[#141412] uppercase">
                  <span className="block overflow-hidden">
                    <span data-gsap="mask-line" className="block">
                      QUALITY
                    </span>
                  </span>
                  <span className="block overflow-hidden">
                    <span data-gsap="mask-line" className="inline-flex items-baseline">
                      <span>IN EVERY DETAIL</span>
                      <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 bg-[#9AD519] inline-block ml-1.5 shrink-0" />
                    </span>
                  </span>
                </h2>

                {/* 3-Column Animated Count-Up Numbers Strip */}
                <div className="mt-6 sm:mt-7 grid grid-cols-3 divide-x divide-[#141412]/20 max-w-[430px]">
                  <div data-gsap="para" className="pr-3 sm:pr-6">
                    <div
                      data-gsap="count-up"
                      data-target="500"
                      data-suffix="+"
                      className="font-display text-[32px] sm:text-[46px] lg:text-[50px] leading-none text-[#141412] tabular-nums"
                    >
                      500+
                    </div>
                    <div className="mt-1.5 text-[8.5px] sm:text-[10px] font-bold tracking-[0.1em] sm:tracking-[0.14em] leading-[1.35] text-[#3A3734] uppercase">
                      PROJECTS
                      <br />
                      COMPLETED
                    </div>
                  </div>

                  <div data-gsap="para" className="px-3 sm:px-6">
                    <div
                      data-gsap="count-up"
                      data-target="100"
                      data-suffix="%"
                      className="font-display text-[32px] sm:text-[46px] lg:text-[50px] leading-none text-[#141412] tabular-nums"
                    >
                      100%
                    </div>
                    <div className="mt-1.5 text-[8.5px] sm:text-[10px] font-bold tracking-[0.1em] sm:tracking-[0.14em] leading-[1.35] text-[#3A3734] uppercase">
                      CLIENT
                      <br />
                      SATISFACTION
                    </div>
                  </div>

                  <div data-gsap="para" className="pl-3 sm:pl-6">
                    <div
                      data-gsap="count-up"
                      data-target="5"
                      data-suffix="+"
                      className="font-display text-[32px] sm:text-[46px] lg:text-[50px] leading-none text-[#141412] tabular-nums"
                    >
                      5+
                    </div>
                    <div className="mt-1.5 text-[8.5px] sm:text-[10px] font-bold tracking-[0.1em] sm:tracking-[0.14em] leading-[1.35] text-[#3A3734] uppercase">
                      YEARS OF
                      <br />
                      EXPERIENCE
                    </div>
                  </div>
                </div>

                <div data-gsap="para" className="hidden md:block mt-7 sm:mt-8">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03, x: 3 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => handleNavigate('Contact')}
                    className="group border border-[#141412]/75 bg-white hover:bg-[#141412] hover:text-white text-[#141412] text-[11px] font-bold tracking-[0.14em] uppercase px-6 py-3 inline-flex items-center gap-3 transition-colors cursor-pointer"
                  >
                    <span>GET A QUOTE</span>
                    <ArrowRight className="w-3.5 h-3.5 stroke-[2] transition-transform duration-200 group-hover:translate-x-1" />
                  </motion.button>
                </div>
              </div>

              {/* Right Column: Slanted 4K Supercar Showreel Frame (unclipped on mobile) */}
              <div className="lg:col-span-7 relative">
                {/* Architectural Lime Corner Squares with Opposing Parallax */}
                <span
                  data-gsap="floating-accent"
                  className="hidden sm:block absolute -top-1.5 left-[10%] w-3 h-3 bg-[#9AD519] z-20 pointer-events-none"
                  aria-hidden="true"
                />
                <span
                  data-gsap="floating-accent"
                  className="hidden sm:block absolute -bottom-1.5 right-[6%] w-2.5 h-2.5 bg-[#9AD519] z-20 pointer-events-none"
                  aria-hidden="true"
                />

                <div
                  onClick={() => setVideoModalOpen(true)}
                  className="gallery-slant-frame group relative aspect-[16/9] w-full overflow-hidden bg-[#0A0B0A] cursor-pointer shadow-[0_20px_45px_rgba(0,0,0,0.18)]"
                >
                  <div
                    data-gsap="media-reveal"
                    data-reveal-dir="right"
                    className="w-full h-full overflow-hidden"
                  >
                    <img
                      data-gsap="parallax-media"
                      data-parallax-speed="24"
                      src={cachedSrc('/src/assets/images/gallery_showreel_supercar_4k_1796800674943.jpg')}
                      alt="4K satin black and neon lime-green supercar showreel in dark studio bay"
                      loading="eager"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 block"
                    />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent pointer-events-none" />

                  {/* Center Play Button */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <span className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-black/60 border border-white/80 group-hover:bg-[#9AD519] group-hover:border-[#9AD519] group-hover:text-[#0A0B0A] group-hover:scale-110 text-white flex items-center justify-center transition-all duration-300">
                      <Play className="w-5 h-5 fill-current ml-0.5" />
                    </span>
                  </div>

                  {/* Bottom WATCH OUR SHOWREEL Label */}
                  <div className="absolute bottom-3.5 sm:bottom-5 inset-x-0 flex items-center justify-center pointer-events-none">
                    <div className="inline-flex items-center gap-2 sm:gap-2.5 px-3.5 sm:px-4 py-1.5 bg-black/70 border border-white/20">
                      <span className="w-5 h-5 rounded-full border border-white/70 flex items-center justify-center">
                        <Play className="w-2.5 h-2.5 fill-white text-white ml-0.5" />
                      </span>
                      <span className="text-[10px] sm:text-[10.5px] font-bold tracking-[0.16em] sm:tracking-[0.18em] text-white uppercase">
                        WATCH OUR SHOWREEL
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ---------------------------------------------------------------
              SECTION 4: BOTTOM DARK BANNER — "LET'S BRING YOUR VISION TO LIFE."
             --------------------------------------------------------------- */}
          <section
            data-gsap="section-reveal"
            className="relative w-full bg-[#090A09] text-white overflow-hidden border-t border-white/10 min-h-[240px] sm:min-h-[280px] flex items-center"
          >
            {/* Right-Side 4K Rear Sports Car with Red Taillights in Smoke */}
            <div
              data-gsap="media-reveal"
              data-reveal-dir="right"
              className="absolute inset-y-0 right-0 w-full lg:w-[58%] pointer-events-none select-none z-0"
            >
              <img
                src={cachedSrc('/src/assets/images/home_4k_reviews_rear_car_1796711031688.jpg')}
                alt="4K gloss-black sports car rear quarter with glowing red LED taillight in studio smoke"
                loading="eager"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-right select-none block"
              />
              <div
                className="absolute inset-0 bg-gradient-to-r from-[#090A09] via-[#090A09]/85 to-transparent"
                aria-hidden="true"
              />
            </div>

            <div className="relative z-10 w-full px-5 sm:px-10 lg:px-[5vw] py-12 sm:py-14">
              <div className="max-w-[680px]">
                <h2 className="text-[20px] sm:text-[28px] lg:text-[32px] font-extrabold tracking-[0.14em] sm:tracking-[0.26em] leading-[1.3] text-white uppercase overflow-hidden">
                  <span data-gsap="mask-line" className="block">
                    LET&apos;S BRING YOUR VISION TO LIFE.
                  </span>
                </h2>
                <p
                  data-gsap="para"
                  className="mt-2.5 text-[11px] sm:text-[12.5px] font-bold tracking-[0.14em] sm:tracking-[0.24em] text-white/80 uppercase"
                >
                  GET IN TOUCH FOR A FREE QUOTE TODAY.
                </p>

                <div data-gsap="para" className="mt-6">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03, x: 3 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => handleNavigate('Contact')}
                    className="group bg-[#9AD519] hover:bg-[#a9e822] text-[#090A09] font-extrabold text-[11.5px] tracking-[0.14em] uppercase px-8 py-3.5 inline-flex items-center gap-3 cursor-pointer transition-colors"
                    style={{ clipPath: 'polygon(8% 0%, 100% 0%, 92% 100%, 0% 100%)' }}
                  >
                    <span>CONTACT US</span>
                    <ArrowRight className="w-4 h-4 stroke-[2.2] transition-transform duration-200 group-hover:translate-x-1" />
                  </motion.button>
                </div>
              </div>
            </div>
          </section>
        </div>
      ) : currentPage === 'contact' ? (
        /* ===================================================================
           PAGE 3: CONTACT PAGE VIEW (Full-Bleed 1080p Hero Video without Diagonal Line)
           =================================================================== */
        <div className="relative w-full bg-white overflow-x-clip">
          {/* SECTION 1: FULL-SCREEN HERO WITH 1080P SPRAY BOOTH VIDEO (NO CUT LINE) */}
          <HeroMouseStage className="relative w-full bg-[#090A09] overflow-hidden min-h-[78svh] sm:min-h-[600px] lg:min-h-[clamp(560px,42vw,780px)] flex flex-col justify-between">
            {/* Full-Bleed Spray Booth Video across the entire Hero Section at 100% Opacity with Mouse Camera Drift */}
            <div className="absolute inset-0 w-full h-full pointer-events-none select-none z-0 overflow-hidden">
              <div
                data-mouse-depth="-38"
                data-mouse-depth-y="-26"
                data-mouse-scale="1.10"
                data-mouse-tilt="1.6"
                className="w-full h-full"
              >
                <video
                  ref={heroVideoRef}
                  data-gsap="hero-video"
                  src={cachedVideoSrc(HERO_VIDEO_BY_PAGE.contact)}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="auto"
                  onLoadedData={markHeroVideoReady}
                  onCanPlay={markHeroVideoReady}
                  onPlaying={markHeroVideoReady}
                  className={`w-full h-full object-cover object-center transition-opacity duration-300 block ${
                    heroVideoReady ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </div>
            </div>

            {/* Spacer matching global CinematicNavbar height */}
            <div className="h-[82px] shrink-0" aria-hidden="true" />

            {/* Hero Left Content over Full-Bleed Video */}
            <div
              data-gsap="hero-content"
              className="relative z-10 w-full px-5 sm:px-10 lg:px-[5vw] pt-10 sm:pt-12 pb-12 sm:pb-14 lg:pb-20 my-auto"
            >
              <div
                data-mouse-depth="22"
                data-mouse-depth-y="14"
                data-mouse-tilt="-1.4"
                className="lg:w-[44%]"
              >
                <motion.div
                  initial={{ x: -16, opacity: 0 }}
                  animate={heroTextReady ? { x: 0, opacity: 1 } : { x: -16, opacity: 0 }}
                  transition={{ duration: 0.52, delay: heroTextReady ? 0.08 : 0, ease: AUTO_EASE }}
                  className="flex items-center gap-2.5 mb-2.5"
                >
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={heroTextReady ? { scale: 1 } : { scale: 0 }}
                    transition={{ duration: 0.4, delay: heroTextReady ? 0.04 : 0, ease: AUTO_EASE }}
                    className="w-2.5 h-2.5 bg-[#9AD519] rounded-[1px] inline-block shrink-0 shadow-[0_0_10px_rgba(154,213,25,0.6)]"
                  />
                  <span className="text-[12px] font-extrabold tracking-[0.16em] uppercase text-[#9AD519] [text-shadow:0_2px_8px_rgba(0,0,0,0.85)]">
                    GET IN TOUCH
                  </span>
                </motion.div>

                <MaskedLineReveal
                  as="h1"
                  ready={heroTextReady}
                  delay={0.14}
                  stagger={0.11}
                  className="font-display text-[54px] sm:text-[96px] xl:text-[116px] leading-[0.84] tracking-[-0.01em] text-white uppercase [text-shadow:0_4px_18px_rgba(0,0,0,0.85)]"
                  lines={[
                    { content: 'CONTACT' },
                    {
                      content: (
                        <>
                          US<span className="text-[#9AD519]">.</span>
                        </>
                      ),
                    },
                  ]}
                />

                <motion.div
                  initial={{ opacity: 0, x: -14 }}
                  animate={heroTextReady ? { opacity: 1, x: 0 } : { opacity: 0, x: -14 }}
                  transition={{ duration: 0.65, delay: heroTextReady ? 0.36 : 0, ease: AUTO_EASE }}
                  className="mt-5 sm:mt-6 border-l-2 border-[#9AD519] pl-4"
                >
                  <p className="text-[12.5px] sm:text-[14px] font-extrabold tracking-[0.12em] text-white uppercase flex items-center gap-1.5 [text-shadow:0_2px_8px_rgba(0,0,0,0.85)]">
                    <span>LET&apos;S TALK ABOUT YOUR PROJECT</span>
                    <span className="w-2 h-2 bg-[#9AD519] inline-block shrink-0" />
                  </p>
                  <p className="mt-2 text-[13.5px] sm:text-[14px] leading-[1.55] text-white/90 font-medium max-w-[320px] [text-shadow:0_2px_8px_rgba(0,0,0,0.85)]">
                    Have a question, need a quote, or want to discuss your ideas? We&apos;re here to help.
                  </p>
                </motion.div>

                <motion.button
                  type="button"
                  initial={{ y: 16, opacity: 0 }}
                  animate={heroTextReady ? { y: 0, opacity: 1 } : { y: 16, opacity: 0 }}
                  transition={{ duration: 0.55, delay: heroTextReady ? 0.54 : 0, ease: AUTO_EASE }}
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => scrollTo('#drop-message')}
                  className="mt-6 sm:mt-7 inline-flex items-center gap-3 group cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span className="w-10 h-10 rounded-full border border-white/75 bg-black/55 group-hover:border-[#9AD519] group-hover:bg-[#9AD519] group-hover:text-[#111211] text-white flex items-center justify-center transition-colors">
                    <ArrowRight className="w-4 h-4 stroke-[2] transition-transform duration-200 group-hover:translate-x-0.5" />
                  </span>
                  <span className="text-[11.5px] font-extrabold tracking-[0.12em] uppercase text-white [text-shadow:0_2px_8px_rgba(0,0,0,0.85)]">
                    REACH OUT TODAY
                  </span>
                </motion.button>
              </div>
            </div>
          </HeroMouseStage>

          {/* SECTION 2: OUR DETAILS ("FIND US HERE.") + INTERACTIVE DARK MAP */}
          <section
            data-gsap="section-reveal"
            className="relative w-full px-5 sm:px-10 lg:px-[5vw] py-10 sm:py-16 bg-white"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
              {/* Left Details Column */}
              <div className="lg:col-span-4 lg:border-r lg:border-[#141412]/15 lg:pr-8 flex flex-col justify-center">
                <div data-gsap="eyebrow" className="flex items-center gap-2.5 mb-2">
                  <span className="w-2.5 h-2.5 bg-[#9AD519] rounded-[1px] inline-block shrink-0" />
                  <span className="text-[12px] font-bold tracking-[0.14em] uppercase text-[#1E1D1B]">
                    OUR DETAILS
                  </span>
                </div>

                <h2 className="font-display text-[46px] sm:text-[68px] lg:text-[72px] leading-[0.86] text-[#141412] uppercase">
                  <span className="block overflow-hidden">
                    <span data-gsap="mask-line" className="block">
                      FIND US
                    </span>
                  </span>
                  <span className="block overflow-hidden">
                    <span data-gsap="mask-line" className="block">
                      HERE<span className="text-[#9AD519]">.</span>
                    </span>
                  </span>
                </h2>

                <ul className="mt-6 sm:mt-7 space-y-4 text-[13.5px] font-semibold text-[#282624]">
                  <li data-gsap="contact-detail" className="flex items-center gap-3.5">
                    <MapPin className="w-5 h-5 text-[#141412] stroke-[1.8] shrink-0" />
                    <span>xxxxxxxx</span>
                  </li>
                  <li data-gsap="contact-detail" className="flex items-center gap-3.5">
                    <Phone className="w-5 h-5 text-[#141412] stroke-[1.8] shrink-0" />
                    <span>xxxxxxxx</span>
                  </li>
                  <li data-gsap="contact-detail" className="flex items-center gap-3.5">
                    <Mail className="w-5 h-5 text-[#141412] stroke-[1.8] shrink-0" />
                    <span>xxxxxxxx</span>
                  </li>
                  <li data-gsap="contact-detail" className="flex items-start gap-3.5">
                    <Clock className="w-5 h-5 text-[#141412] stroke-[1.8] shrink-0 mt-0.5" />
                    <div className="leading-[1.4]">
                      <div>Mon – Sat: 9AM – 8PM</div>
                      <div>Sunday: 10AM – 6PM</div>
                    </div>
                  </li>
                </ul>
              </div>

              {/* Right Interactive Dark Studio Map */}
              <div className="lg:col-span-8">
                <div
                  data-gsap="media-reveal"
                  data-reveal-dir="down"
                  className="relative w-full h-[280px] sm:h-[380px] lg:h-[clamp(360px,26vw,480px)] rounded-[4px] overflow-hidden bg-[#151615] shadow-[0_14px_34px_rgba(0,0,0,0.16)] border border-black/15"
                >
                  <div
                    className="w-full h-full transition-transform duration-300 ease-out"
                    style={{ transform: `scale(${mapZoom})` }}
                  >
                    <img
                      src={cachedSrc('/src/assets/images/contact_4k_dark_map_1796711071779.jpg')}
                      alt="Dark mode city street map showing Bar Nunn Customs studio location"
                      loading="eager"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover select-none"
                    />
                  </div>

                  {/* Center Glowing Lime-Green Location Pin + Bar Nunn Customs Tooltip */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="relative flex flex-col items-center -mt-6">
                      <div className="bg-[#0E0F0E]/95 border border-white/15 text-white text-[13px] font-bold px-4 py-1.5 rounded-[4px] shadow-xl mb-2 tracking-wide">
                        Bar Nunn Customs
                      </div>
                      <div className="relative flex items-center justify-center">
                        <span className="absolute w-14 h-14 rounded-full bg-[#9AD519]/20 animate-ping" />
                        <span className="absolute w-10 h-10 rounded-full bg-[#9AD519]/30" />
                        <div className="relative w-8 h-8 rounded-full bg-[#9AD519] text-[#0E0F0E] flex items-center justify-center shadow-[0_0_18px_rgba(154,213,25,0.65)]">
                          <MapPin className="w-4.5 h-4.5 stroke-[2.5]" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Top-Right Recenter / Compass Button */}
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.92 }}
                    onClick={() => setMapZoom(1)}
                    aria-label="Recenter map"
                    className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-[#0E0F0E]/90 hover:bg-[#1E201E] border border-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <Navigation className="w-4 h-4 fill-white" />
                  </motion.button>

                  {/* Bottom-Right Working Zoom + / - Controls */}
                  <div className="absolute bottom-3.5 right-3.5 flex flex-col bg-[#0E0F0E]/90 border border-white/20 divide-y divide-white/15">
                    <button
                      type="button"
                      onClick={() => setMapZoom((z) => Math.min(1.6, Number((z + 0.2).toFixed(1))))}
                      aria-label="Zoom in map"
                      className="w-8 h-8 hover:bg-white/10 text-white flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setMapZoom((z) => Math.max(1, Number((z - 0.2).toFixed(1))))}
                      aria-label="Zoom out map"
                      className="w-8 h-8 hover:bg-white/10 text-white flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 3: DARK SPLIT ("DROP US A MESSAGE.") + 4K WRAPZONE WORKSHOP BAY
              Full-width edge-to-edge 12-column split so form & studio fill the monitor cleanly. */}
          <section
            id="drop-message"
            data-gsap="section-reveal"
            className="relative w-full bg-[#0B0C0B] text-white overflow-hidden"
          >
            <div className="w-full grid grid-cols-1 lg:grid-cols-12 items-stretch">
              {/* Left-Side Form Column (5 cols) */}
              <div className="lg:col-span-5 px-5 sm:px-10 lg:pl-[5vw] lg:pr-8 py-10 sm:py-16 flex flex-col justify-center relative z-10">
                <div data-gsap="eyebrow" className="flex items-center gap-2.5 mb-2">
                  <span className="w-2.5 h-2.5 bg-[#9AD519] rounded-[1px] inline-block shrink-0" />
                  <span className="text-[12px] font-bold tracking-[0.14em] uppercase text-white/90">
                    SEND A MESSAGE
                  </span>
                </div>

                <h2 className="font-display text-[46px] sm:text-[68px] lg:text-[72px] leading-[0.86] text-white uppercase">
                  <span className="block overflow-hidden">
                    <span data-gsap="mask-line" className="block">
                      DROP US
                    </span>
                  </span>
                  <span className="block overflow-hidden">
                    <span data-gsap="mask-line" className="block">
                      A MESSAGE<span className="text-[#9AD519]">.</span>
                    </span>
                  </span>
                </h2>

                <p
                  data-gsap="para"
                  className="mt-3.5 text-[13.5px] leading-[1.55] text-white/75 font-medium max-w-[330px]"
                >
                  Fill out the form and we&apos;ll get back to you as soon as possible.
                </p>

                {contactSent ? (
                  <motion.div
                    initial={{ opacity: 0, y: 12, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.4, ease: AUTO_EASE }}
                    className="mt-7 p-6 bg-white/5 border border-[#9AD519]/40"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <span className="w-8 h-8 rounded-full bg-[#9AD519]/20 text-[#9AD519] flex items-center justify-center">
                        <Check className="w-4 h-4 stroke-[2.5]" />
                      </span>
                      <span className="font-display text-[26px] tracking-wide uppercase">
                        MESSAGE RECEIVED
                      </span>
                    </div>
                    <p className="text-[13px] text-white/75 leading-relaxed">
                      Thanks, <strong className="text-white">{contactForm.name}</strong>. Our studio team will reach out to <strong className="text-[#9AD519]">{contactForm.email}</strong> shortly.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setContactSent(false);
                        setContactForm({ name: '', email: '', service: '', message: '' });
                      }}
                      className="mt-4 text-[12px] font-bold uppercase tracking-wider text-[#9AD519] hover:underline cursor-pointer"
                    >
                      Send Another Message
                    </button>
                  </motion.div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="mt-7 space-y-3.5">
                    <div data-gsap="form-field" className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <input
                        type="text"
                        required
                        placeholder="Your Name *"
                        value={contactForm.name}
                        onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                        className="automotive-input w-full bg-[#121312]/55 lg:bg-[#121312] backdrop-blur-[2px] lg:backdrop-blur-none border border-white/30 lg:border-white/25 focus:border-[#9AD519] px-4 py-3 text-[13px] text-white placeholder:text-white/60 focus:outline-none"
                      />
                      <input
                        type="email"
                        required
                        placeholder="Your Email *"
                        value={contactForm.email}
                        onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                        className="automotive-input w-full bg-[#121312]/55 lg:bg-[#121312] backdrop-blur-[2px] lg:backdrop-blur-none border border-white/30 lg:border-white/25 focus:border-[#9AD519] px-4 py-3 text-[13px] text-white placeholder:text-white/60 focus:outline-none"
                      />
                    </div>

                    <div data-gsap="form-field">
                      <select
                        value={contactForm.service}
                        onChange={(e) => setContactForm({ ...contactForm, service: e.target.value })}
                        className="automotive-input w-full bg-[#121312]/55 lg:bg-[#121312] backdrop-blur-[2px] lg:backdrop-blur-none border border-white/30 lg:border-white/25 focus:border-[#9AD519] px-4 py-3 text-[13px] text-white/95 focus:outline-none"
                      >
                        <option value="">Select Service</option>
                        {SERVICES.map((s) => (
                          <option key={s.id} value={s.title} className="bg-[#121312] text-white">
                            {s.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div data-gsap="form-field">
                      <textarea
                        rows={4}
                        placeholder="Your Message..."
                        value={contactForm.message}
                        onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                        className="automotive-input w-full bg-[#121312]/55 lg:bg-[#121312] backdrop-blur-[2px] lg:backdrop-blur-none border border-white/30 lg:border-white/25 focus:border-[#9AD519] px-4 py-3 text-[13px] text-white placeholder:text-white/60 focus:outline-none resize-none"
                      />
                    </div>

                    <div data-gsap="form-field" className="pt-1">
                      <motion.button
                        type="submit"
                        whileHover={{ scale: 1.03, x: 3 }}
                        whileTap={{ scale: 0.96 }}
                        className="group bg-[#9AD519] hover:bg-[#a9e822] text-[#0B0C0B] font-extrabold text-[12px] tracking-[0.1em] uppercase px-8 py-3.5 inline-flex items-center gap-2.5 cursor-pointer transition-colors"
                        style={{ clipPath: 'polygon(6% 0%, 100% 0%, 94% 100%, 0% 100%)' }}
                      >
                        <span>SEND MESSAGE</span>
                        <ArrowRight className="w-4 h-4 stroke-[2.5] transition-transform duration-200 group-hover:translate-x-1" />
                      </motion.button>
                    </div>
                  </form>
                )}
              </div>

              {/* Right-Side Bar Nunn Customs Workshop Bay: background behind Send a Message on mobile, 7-col angled split on desktop */}
              <div className="absolute inset-0 z-0 pointer-events-none lg:pointer-events-auto lg:inset-auto lg:col-span-7 lg:relative lg:min-h-[clamp(520px,36vw,680px)] overflow-hidden">
                {/* Diagonal Lime-Green Accent Border Line (desktop only) */}
                <div
                  data-gsap="workshop-lime-line"
                  className="hidden lg:block absolute inset-0 bg-[#9AD519] z-10 pointer-events-none"
                  style={{ clipPath: 'polygon(17% 0%, 17.6% 0%, 0.6% 100%, 0% 100%)' }}
                />
                {/* Clipped Bar Nunn Customs Workshop Image (full-bleed background on mobile, angled on lg+) */}
                <div className="contact-workshop-clip relative w-full h-full overflow-hidden">
                  <div
                    data-gsap="media-reveal"
                    data-reveal-dir="right"
                    className="w-full h-full overflow-hidden"
                  >
                    <img
                      data-gsap="parallax-media"
                      data-parallax-speed="24"
                      src={cachedSrc('/assets/aistudio/image_9f4b62c2.png')}
                      alt="Detailer in black gloves buffing a satin and gloss black BMW hood with a microfiber towel in a dark studio"
                      loading="eager"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center select-none"
                    />
                  </div>
                </div>
                {/* Mobile-only dark gradient scrim so Send a Message form stays crisp over background image */}
                <div
                  aria-hidden="true"
                  className="lg:hidden absolute inset-0 bg-gradient-to-b from-[#0B0C0B]/44 via-[#0B0C0B]/28 to-[#0B0C0B]/48 pointer-events-none"
                />
              </div>
            </div>
          </section>
        </div>
      ) : (
        /* ===================================================================
           PAGE 3: HOME PAGE VIEW (Full-Width Edge-to-Edge Ratio on Pure White)
           =================================================================== */
        <div className="w-full bg-white overflow-x-clip">
          <HeroMouseStage
            as="div"
            id="home"
            className="relative w-full bg-[#090A09] overflow-hidden min-h-[82svh] sm:min-h-[660px] lg:min-h-[clamp(640px,46vw,860px)] flex flex-col justify-between"
          >
            {/* Full-Screen Unveiling Wrapped Luxury Car Video with Mouse Camera Drift & Vignette */}
            <div className="absolute inset-0 w-full h-full pointer-events-none select-none z-0 overflow-hidden">
              <div
                data-mouse-depth="-38"
                data-mouse-depth-y="-26"
                data-mouse-scale="1.10"
                data-mouse-tilt="1.6"
                className="w-full h-full"
              >
                <video
                  ref={heroVideoRef}
                  data-gsap="hero-video"
                  src={cachedVideoSrc(HERO_VIDEO_BY_PAGE.home)}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="auto"
                  onLoadedData={markHeroVideoReady}
                  onCanPlay={markHeroVideoReady}
                  onPlaying={markHeroVideoReady}
                  className={`w-full h-full object-cover object-center transition-opacity duration-300 block ${
                    heroVideoReady ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </div>
              {/* Subtle top & left directional vignette so white text stays crisp even against bright studio light tubes */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(8,9,8,0.68) 0%, rgba(8,9,8,0.18) 26%, rgba(8,9,8,0.18) 78%, rgba(8,9,8,0.55) 100%), linear-gradient(90deg, rgba(8,9,8,0.72) 0%, rgba(8,9,8,0.34) 44%, rgba(8,9,8,0) 75%)',
                }}
              />
            </div>

            {/* Spacer for persistent global CinematicNavbar */}
            <div className="h-[82px] shrink-0" aria-hidden="true" />

            {/* HERO CONTENT ROW — High-Contrast White & Neon Lime Typography */}
            <div
              data-gsap="hero-content"
              className="relative z-10 w-full px-5 sm:px-10 lg:px-[5vw] pt-10 sm:pt-14 lg:pt-16 pb-12 sm:pb-14 lg:pb-20 my-auto grid grid-cols-1 lg:grid-cols-12 items-start"
            >
              <div
                data-mouse-depth="22"
                data-mouse-depth-y="14"
                data-mouse-tilt="-1.4"
                className="lg:col-span-6 xl:col-span-5 pt-1"
              >
                <CharHeroReveal
                  lines={[
                    { text: 'WRAP IT.' },
                    { text: 'DRIVE IT', accentDot: true },
                  ]}
                  ready={heroTextReady}
                  className="font-display text-[54px] sm:text-[96px] xl:text-[124px] leading-[0.86] tracking-[-0.01em] text-white uppercase [text-shadow:0_4px_18px_rgba(0,0,0,0.85)]"
                  delay={0.12}
                  stagger={0.032}
                />

                <WordStaggerReveal
                  text="Transform your ride with premium wraps, PPF and custom designs."
                  ready={heroTextReady}
                  className="mt-4 sm:mt-5 text-[14.5px] sm:text-[17.5px] leading-[1.5] text-white/95 font-medium max-w-[355px] [text-shadow:0_2px_10px_rgba(0,0,0,0.9)]"
                  delay={0.36}
                  stagger={0.034}
                />

                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={heroTextReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
                  transition={{ duration: 0.62, delay: heroTextReady ? 0.58 : 0, ease: AUTO_EASE }}
                  className="mt-6 sm:mt-8 flex items-center gap-5 flex-wrap"
                >
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03, x: 3 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => handleNavigate('Services')}
                    className="group bg-[#9AD519] hover:bg-[#a9e822] text-[#0E0F0E] text-[13px] font-extrabold tracking-[0.04em] px-7 py-3.5 rounded-full inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 transition-colors shadow-[0_8px_24px_rgba(154,213,25,0.35)] cursor-pointer"
                  >
                    <span>Explore Services</span>
                    <ArrowRight className="w-4 h-4 text-[#0E0F0E] stroke-[2.5] transition-transform duration-200 group-hover:translate-x-1" />
                  </motion.button>
                </motion.div>
              </div>
            </div>
          </HeroMouseStage>

          {/* SECTION 2: OUR SERVICES ("BUILT FOR PERFECTION.") */}
          <section
            id="services"
            data-gsap="section-reveal"
            className="relative z-10 w-full px-5 sm:px-10 lg:px-[5vw] pt-10 sm:pt-14 pb-12 sm:pb-16 bg-white"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
              <div className="lg:col-span-4 xl:col-span-3 pr-2">
                <div data-gsap="eyebrow" className="flex items-center gap-2.5 mb-2">
                  <span className="w-2.5 h-2.5 bg-[#9AD519] rounded-[1px] inline-block shrink-0" />
                  <span className="text-[12px] font-bold tracking-[0.14em] uppercase text-[#1E1D1B]">
                    OUR SERVICES
                  </span>
                </div>

                <h2 className="font-display text-[44px] sm:text-[62px] xl:text-[72px] leading-[0.88] text-[#141412] uppercase">
                  <span className="block overflow-hidden">
                    <span data-gsap="mask-line" className="block">BUILT FOR</span>
                  </span>
                  <span className="block overflow-hidden">
                    <span data-gsap="mask-line" className="block">
                      PERFECTION<span className="text-[#9AD519]">.</span>
                    </span>
                  </span>
                </h2>

                <p data-gsap="para" className="mt-4 text-[13.5px] leading-[1.55] text-[#3A3734] font-medium max-w-[270px]">
                  From wraps to coatings, we offer complete protection and style for your vehicle.
                </p>

                <motion.button
                  data-gsap="para"
                  type="button"
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleNavigate('Services')}
                  className="mt-6 inline-flex items-center gap-3 group cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span className="w-10 h-10 rounded-full border border-[#141412]/45 group-hover:border-[#141412] group-hover:bg-[#141412] group-hover:text-white flex items-center justify-center transition-colors">
                    <ArrowRight className="w-4 h-4 stroke-[2] transition-transform duration-200 group-hover:translate-x-0.5" />
                  </span>
                  <span className="text-[13px] font-bold text-[#141412]">
                    View All Services
                  </span>
                </motion.button>
              </div>

              <div className="lg:col-span-8 xl:col-span-9">
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-5 px-0 sm:px-2 py-2 sm:py-4">
                  {SERVICES.map((service, idx) => (
                    <div
                      key={service.id}
                      data-gsap="home-service-card"
                      className={idx === 4 ? 'col-span-2 sm:col-span-1' : ''}
                    >
                      <CursorTiltCard
                        baseRotate={-5.5}
                        className={`group relative ${
                          idx === 4 ? 'aspect-[16/9] sm:aspect-[10/17]' : 'aspect-[4/5] sm:aspect-[10/17]'
                        } w-full rounded-[13px] overflow-hidden bg-[#0A0B0A] shadow-[0_14px_26px_rgba(0,0,0,0.24)] sm:shadow-[0_18px_32px_rgba(0,0,0,0.28)] hover:shadow-[0_26px_42px_rgba(0,0,0,0.38)] text-left`}
                      >
                        <img
                          src={cachedSrc(service.image4k)}
                          alt={service.title}
                          loading="eager"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-108"
                        />

                        <div className="absolute inset-x-0 bottom-0 h-[40%] bg-gradient-to-t from-[#050605] via-[#050605]/90 to-transparent pointer-events-none" />

                        <div className="absolute inset-x-0 bottom-0 px-3 sm:px-3.5 pb-3 sm:pb-3.5 pt-2 flex items-center justify-between gap-1">
                          <span className="text-[12px] sm:text-[12.5px] xl:text-[13.5px] font-bold text-white tracking-tight truncate">
                            {service.title}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 text-white/90 group-hover:text-[#9AD519] group-hover:translate-x-1 transition-all shrink-0" />
                        </div>
                      </CursorTiltCard>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* =================================================================
              SECTION 3 (FROM IMAGE 1): OUR WORK ("PROJECTS WE'RE PROUD OF.")
             ================================================================= */}
          <section
            id="gallery"
            data-gsap="section-reveal"
            className="relative w-full overflow-hidden py-14 sm:py-16 lg:py-14 bg-white min-h-[360px] sm:min-h-[420px] lg:min-h-0 flex items-center lg:block"
          >
            <div className="w-full grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-0">
              {/* Left Text Column */}
              <div className="relative z-10 lg:col-span-5 px-5 sm:px-10 lg:pl-[5vw] lg:pr-6 [text-shadow:0_1px_12px_rgba(255,255,255,0.95)] lg:[text-shadow:none]">
                <div data-gsap="eyebrow" className="flex items-center gap-2.5 mb-2">
                  <span className="w-2.5 h-2.5 bg-[#9AD519] rounded-[1px] inline-block shrink-0" />
                  <span className="text-[12px] font-bold tracking-[0.14em] uppercase text-[#1E1D1B]">
                    OUR WORK
                  </span>
                </div>

                <h2 className="font-display text-[44px] sm:text-[68px] xl:text-[82px] leading-[0.88] text-[#141412] uppercase">
                  <span className="block overflow-hidden">
                    <span data-gsap="mask-line" className="block">PROJECTS</span>
                  </span>
                  <span className="block overflow-hidden">
                    <span data-gsap="mask-line" className="block sm:whitespace-nowrap">
                      WE&apos;RE PROUD OF<span className="text-[#9AD519]">.</span>
                    </span>
                  </span>
                </h2>

                <p data-gsap="para" className="mt-4 text-[14px] leading-[1.55] text-[#282624] lg:text-[#3A3734] font-medium max-w-[290px]">
                  A glimpse of our latest wraps, coatings and custom designs.
                </p>

                <motion.button
                  data-gsap="para"
                  type="button"
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleNavigate('Gallery')}
                  className="mt-6 inline-flex items-center gap-3 group cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span className="w-10 h-10 rounded-full border border-[#141412]/60 lg:border-[#141412]/45 bg-white/75 lg:bg-transparent group-hover:border-[#141412] group-hover:bg-[#141412] group-hover:text-white flex items-center justify-center transition-colors">
                    <ArrowRight className="w-4 h-4 stroke-[2] transition-transform duration-200 group-hover:translate-x-0.5" />
                  </span>
                  <span className="text-[12px] font-extrabold tracking-[0.08em] uppercase text-[#141412]">
                    VIEW GALLERY
                  </span>
                </motion.button>
              </div>

              {/* Right Flush-Edge 4K Forged Wheel: full-bleed background behind text on mobile, 7 cols right on desktop */}
              <div className="absolute inset-0 z-0 pointer-events-none lg:pointer-events-auto lg:inset-auto lg:col-span-7 lg:relative flex justify-end overflow-hidden bg-white">
                <div
                  data-gsap="media-reveal"
                  data-reveal-dir="right"
                  className="w-full h-full lg:h-auto lg:min-h-[30vw] bg-white flex justify-end items-center overflow-hidden"
                >
                  <img
                    src={cachedSrc('/src/assets/images/home_4k_work_wheel_caliper_1796711030820.jpg')}
                    alt="4K close-up of gloss-black forged wheel with bright lime-green brake caliper and black paint splatter"
                    loading="eager"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full lg:h-auto lg:max-h-[36vw] object-cover object-right lg:object-contain lg:object-right blend-white work-wheel-mask select-none block"
                  />
                </div>
                {/* Mobile-only soft white directional readability veil so dark text stays crisp over the wheel */}
                <div
                  aria-hidden="true"
                  className="lg:hidden absolute inset-0 bg-gradient-to-r from-white/58 via-white/24 to-transparent pointer-events-none"
                />
              </div>
            </div>
          </section>

          {/* =================================================================
              SECTION 4 (FROM IMAGE 1): DARK ROUNDED REVIEWS BANNER
             ================================================================= */}
          <section
            id="reviews"
            className="relative z-10 w-full px-4 sm:px-10 lg:px-[5vw] py-6 sm:py-10 bg-white"
          >
            <div
              data-gsap="reviews-banner"
              className="relative rounded-[18px] sm:rounded-[20px] bg-[#111211] text-white overflow-hidden shadow-[0_18px_42px_rgba(0,0,0,0.22)]"
            >
              {/* Right-Side 4K Gloss-Black Rear Coupe with Glowing Red LED Taillight */}
              <div className="hidden lg:block absolute inset-y-0 right-0 w-[34%] pointer-events-none select-none z-0 overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={`car-${currentReview.id}`}
                    src={cachedSrc(currentReview.carImg4k)}
                    alt="4K gloss black sports car rear quarter with red LED taillight"
                    loading="eager"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    initial={{ opacity: 0, scale: 1.05 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.45, ease: AUTO_EASE }}
                    className="w-full h-full object-cover object-right review-car-fade"
                  />
                </AnimatePresence>
                <div className="absolute inset-0 bg-gradient-to-r from-[#111211] via-[#111211]/35 to-transparent" />
              </div>

              <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center px-5 sm:px-10 py-7 sm:py-10 gap-7 sm:gap-8 lg:gap-0">
                {/* Left Column: Heading & Arrows */}
                <div className="lg:col-span-4 lg:pr-8 lg:border-r lg:border-white/15">
                  <div data-gsap="eyebrow" className="flex items-center gap-2.5 mb-2">
                    <span className="w-2.5 h-2.5 bg-[#9AD519] rounded-[1px] inline-block shrink-0" />
                    <span className="text-[11.5px] font-bold tracking-[0.14em] uppercase text-white/85">
                      WHAT OUR CLIENTS SAY
                    </span>
                  </div>

                  <h2 className="font-display text-[40px] sm:text-[56px] lg:text-[60px] leading-[0.88] text-white uppercase">
                    <span className="block overflow-hidden">
                      <span data-gsap="mask-line" className="block">REAL PEOPLE.</span>
                    </span>
                    <span className="block overflow-hidden">
                      <span data-gsap="mask-line" className="block sm:whitespace-nowrap">
                        REAL REVIEWS<span className="text-[#9AD519]">.</span>
                      </span>
                    </span>
                  </h2>

                  <p data-gsap="para" className="mt-3 text-[13px] leading-[1.5] text-white/70 font-medium max-w-[240px]">
                    Trusted by car enthusiasts and businesses alike.
                  </p>

                  <div data-gsap="para" className="mt-5 flex items-center gap-3">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.08 }}
                      whileTap={{ scale: 0.92 }}
                      onClick={handlePrevReview}
                      aria-label="Previous review"
                      className="w-9 h-9 rounded-full border border-white/30 hover:border-[#9AD519] hover:text-[#9AD519] flex items-center justify-center text-white/80 transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4 stroke-[1.8]" />
                    </motion.button>
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.08 }}
                      whileTap={{ scale: 0.92 }}
                      onClick={handleNextReview}
                      aria-label="Next review"
                      className="w-9 h-9 rounded-full border border-white/70 hover:bg-[#9AD519] hover:border-[#9AD519] hover:text-[#111211] flex items-center justify-center text-white transition-colors cursor-pointer"
                    >
                      <ArrowRight className="w-4 h-4 stroke-[1.8]" />
                    </motion.button>
                  </div>
                </div>

                {/* Center Column: Lime Quote + Testimonial + Avatar + 5 Stars */}
                <div className="lg:col-span-5 lg:pl-8 lg:pr-6 min-h-[160px] sm:min-h-[175px] flex flex-col justify-center">
                  <div data-gsap="eyebrow" className="text-[#9AD519] font-display text-[44px] sm:text-[48px] leading-[0.65] select-none mb-2">
                    &ldquo;
                  </div>

                  <div data-gsap="para">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={`review-${currentReview.id}`}
                        initial={{ opacity: 0, x: 18 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -18 }}
                        transition={{ duration: 0.36, ease: AUTO_EASE }}
                      >
                        <p className="text-[14px] sm:text-[15.5px] leading-[1.6] font-medium text-white/95 max-w-[390px]">
                          {currentReview.quote}
                        </p>

                      <div className="mt-5 sm:mt-6 flex items-center justify-between gap-4 flex-wrap">
                        <div className="flex items-center gap-3">
                          <img
                            src={cachedSrc(currentReview.avatar)}
                            alt={currentReview.name}
                            loading="eager"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="w-10 h-10 rounded-full object-cover border border-white/20 shrink-0"
                          />
                          <div>
                            <div className="text-[13.5px] font-bold text-white leading-tight">
                              {currentReview.name}
                            </div>
                            <div className="text-[11.5px] font-medium text-white/60 mt-0.5">
                              {currentReview.vehicle}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 text-[#9AD519]" aria-label="5 out of 5 stars">
                          {[...Array(5)].map((_, i) => (
                            <svg key={i} className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.368 2.447a1 1 0 00-.364 1.118l1.287 3.957c.3.921-.755 1.688-1.54 1.118l-3.368-2.447a1 1 0 00-1.175 0l-3.368 2.447c-.784.57-1.838-.197-1.539-1.118l1.287-3.957a1 1 0 00-.364-1.118L2.065 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69l1.284-3.957z" />
                            </svg>
                          ))}
                        </div>
                      </div>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>

                {/* Right spacer for desktop car artwork */}
                <div className="hidden lg:block lg:col-span-3" />
              </div>
            </div>
          </section>

          {/* =================================================================
              SECTION 5: ABOUT US ("MORE THAN JUST A WRAP.") — TEXT LEFT, 100% OPACITY VIDEO RIGHT
             ================================================================= */}
          <section
            id="about"
            data-gsap="section-reveal"
            className="relative w-full overflow-hidden bg-[#0B0C0B] md:bg-white"
          >
            <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
              {/* Left Text Column — Crisp white over background video on mobile, dark on white for desktop */}
              <div className="relative z-10 md:col-span-5 px-5 sm:px-10 md:pl-[5vw] md:pr-[3vw] py-14 sm:py-16 lg:py-20 flex flex-col justify-center [text-shadow:0_2px_12px_rgba(0,0,0,0.85)] md:[text-shadow:none]">
                <div data-gsap="eyebrow" className="flex items-center gap-2.5 mb-2.5">
                  <span className="w-2.5 h-2.5 bg-[#9AD519] rounded-[1px] inline-block shrink-0" />
                  <span className="text-[12px] font-bold tracking-[0.14em] uppercase text-[#9AD519] md:text-[#1E1D1B]">
                    ABOUT US
                  </span>
                </div>

                <h2 className="font-display text-[44px] sm:text-[62px] lg:text-[74px] xl:text-[86px] leading-[0.86] text-white md:text-[#141412] uppercase [text-shadow:0_3px_14px_rgba(0,0,0,0.7)] md:[text-shadow:none]">
                  <span className="block overflow-hidden">
                    <span data-gsap="mask-line" className="block">MORE THAN</span>
                  </span>
                  <span className="block overflow-hidden">
                    <span data-gsap="mask-line" className="block sm:whitespace-nowrap">
                      JUST A WRAP<span className="text-[#9AD519]">.</span>
                    </span>
                  </span>
                </h2>

                <p data-gsap="para" className="mt-5 text-[13px] sm:text-[14px] font-bold tracking-[0.12em] leading-[1.6] text-white/95 md:text-[#1E1D1B] uppercase max-w-[440px]">
                  WE&apos;RE A PREMIUM CAR WRAP AND PROTECTION STUDIO, DEDICATED TO BRINGING YOUR VISION TO LIFE.
                </p>

                <p data-gsap="para" className="mt-4 sm:mt-5 text-[13.5px] sm:text-[14px] leading-[1.65] text-white/85 md:text-[#3A3734] font-medium max-w-[440px]">
                  With years of experience, we specialize in high-quality wraps, PPF and custom designs that not only look amazing but also protect your vehicle for the long run.
                </p>

                <p data-gsap="para" className="mt-3.5 text-[13.5px] sm:text-[14px] leading-[1.65] text-white/85 md:text-[#3A3734] font-medium max-w-[440px]">
                  Our team is passionate about cars and committed to delivering flawless results, whether it&apos;s a full color change, a custom graphic or long-lasting ceramic coating.
                </p>

                <div data-gsap="para" className="mt-7 sm:mt-8">
                  <motion.button
                    type="button"
                    whileHover={{ x: 4 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => scrollTo('#gallery')}
                    className="inline-flex items-center gap-3 group cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span className="w-10 h-10 rounded-full border border-white/75 md:border-[#141412]/45 bg-black/45 md:bg-transparent text-white md:text-[#141412] group-hover:border-[#9AD519] md:group-hover:border-[#141412] group-hover:bg-[#9AD519] md:group-hover:bg-[#141412] group-hover:text-[#111211] md:group-hover:text-white flex items-center justify-center transition-colors">
                      <ArrowRight className="w-4 h-4 stroke-[2] transition-transform duration-200 group-hover:translate-x-0.5" />
                    </span>
                    <span className="text-[12px] font-extrabold tracking-[0.12em] uppercase text-white md:text-[#141412]">
                      OUR WORK
                    </span>
                  </motion.button>
                </div>
              </div>

              {/* Studio Coating Video: full-bleed background on mobile, 7 cols right on tablet/desktop */}
              <div
                data-gsap="media-reveal"
                data-reveal-dir="right"
                className="absolute inset-0 z-0 pointer-events-none md:pointer-events-auto md:relative md:inset-auto md:col-span-7 bg-black md:min-h-[clamp(440px,34vw,640px)] overflow-hidden"
              >
                <video
                  src={cachedVideoSrc('/assets/aistudio/Detailer_applying_coating_to_car_e4221a7c_1080p_7ca3db6b.mp4')}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="auto"
                  className="w-full h-full object-cover object-center opacity-100 block"
                />
                {/* Mobile-only dark gradient scrim so About Us text pops cleanly over the video */}
                <div
                  aria-hidden="true"
                  className="md:hidden absolute inset-0 bg-gradient-to-b from-black/42 via-black/26 to-black/46 pointer-events-none"
                />
              </div>
            </div>
          </section>
        </div>
      )}

      {/* =====================================================================
          SHARED FOOTER FROM 3RD IMAGE (image_79cf0301.png) — USED ON ALL PAGES
         ===================================================================== */}
      <footer className="relative w-full bg-[#0A0B0A] text-white overflow-hidden">
        {/* Subtle 4K Dark Sports Car Hood Silhouette emerging flush bottom-right */}
        <div
          data-gsap="footer-car"
          className="hidden md:block absolute right-0 bottom-0 w-[34%] xl:w-[30%] h-full pointer-events-none select-none z-0"
        >
          <img
            src={cachedSrc('/src/assets/images/footer_4k_car_silhouette_1796711072479.jpg')}
            alt="Subtle rim-lit gloss black sports car hood silhouette"
            loading="eager"
            decoding="async"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-right-bottom opacity-85 footer-silhouette-mask"
          />
        </div>

        <div className="relative z-10 w-full px-5 sm:px-10 lg:px-[5vw] pt-10 sm:pt-12 pb-8">
          <div className="grid grid-cols-2 lg:grid-cols-12 gap-7 sm:gap-8 lg:gap-6 pb-10 border-b border-white/10">
            {/* Col 1: BAR NUNN CUSTOMS Italic Wordmark + DRIVE DIFFERENT */}
            <div data-gsap="footer-col" className="col-span-2 lg:col-span-4 pr-4">
              <a
                href="#home"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavigate('Home', '#home');
                }}
                className="font-display italic text-[32px] sm:text-[42px] leading-none tracking-[0.02em] text-white inline-flex items-center flex-wrap group"
              >
                <span>BAR NUNN</span>
                <span className="text-[#9AD519] font-sans-body font-black not-italic mx-1.5 text-[28px] sm:text-[32px] leading-none skew-x-[-14deg] transition-transform duration-300 group-hover:translate-x-0.5">
                  //
                </span>
                <span>CUSTOMS</span>
              </a>
              <div className="mt-2.5 text-[10.5px] font-semibold tracking-[0.34em] text-white/75 uppercase">
                DRIVE DIFFERENT
              </div>
            </div>

            {/* Col 2: QUICK LINKS */}
            <div data-gsap="footer-col" className="col-span-1 lg:col-span-2">
              <h3 className="text-[11.5px] font-extrabold tracking-[0.12em] uppercase text-white mb-4">
                QUICK LINKS
              </h3>
              <ul className="space-y-2.5 text-[12.5px] text-white/75 font-medium">
                {[
                  { label: 'Services', href: '#services' },
                  { label: 'Gallery', href: '#gallery' },
                  { label: 'Reviews', href: '#reviews' },
                  { label: 'About', href: '#about' },
                  { label: 'Contact', href: '#contact' },
                ].map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate(link.label, link.href);
                      }}
                      className="inline-block hover:text-[#9AD519] hover:translate-x-1 transition-all duration-200"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Col 3: OUR SERVICES */}
            <div data-gsap="footer-col" className="col-span-1 lg:col-span-2">
              <h3 className="text-[11.5px] font-extrabold tracking-[0.12em] uppercase text-white mb-4">
                OUR SERVICES
              </h3>
              <ul className="space-y-2.5 text-[12.5px] text-white/75 font-medium">
                {[
                  { label: 'Car Wraps' },
                  { label: 'PPF' },
                  { label: 'Custom Graphics' },
                  { label: 'Powder Coating' },
                  { label: 'Ceramic Coating' },
                ].map((item) => (
                  <li key={item.label}>
                    <span className="text-white/75">
                      {item.label}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Col 4: GET IN TOUCH + Social Icons */}
            <div data-gsap="footer-col" className="col-span-2 lg:col-span-4">
              <h3 className="text-[11.5px] font-extrabold tracking-[0.12em] uppercase text-white mb-4">
                GET IN TOUCH
              </h3>
              <ul className="space-y-2.5 text-[12.5px] text-white/80 font-medium">
                <li className="flex items-center gap-2.5">
                  <MapPin className="w-3.5 h-3.5 text-[#9AD519] shrink-0" />
                  <span>xxxxxxxx</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="w-3.5 h-3.5 text-[#9AD519] shrink-0" />
                  <span>xxxxxxxx</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="w-3.5 h-3.5 text-[#9AD519] shrink-0" />
                  <span>xxxxxxxx</span>
                </li>
              </ul>

              <div className="mt-5 flex items-center gap-4 text-white">
                {/* Instagram */}
                <motion.a
                  whileHover={{ y: -2, scale: 1.12 }}
                  whileTap={{ scale: 0.92 }}
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigate('Contact');
                  }}
                  aria-label="Instagram"
                  className="hover:text-[#9AD519] transition-colors"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="2" y="2" width="20" height="20" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                  </svg>
                </motion.a>

                {/* Facebook */}
                <motion.a
                  whileHover={{ y: -2, scale: 1.12 }}
                  whileTap={{ scale: 0.92 }}
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigate('Contact');
                  }}
                  aria-label="Facebook"
                  className="hover:text-[#9AD519] transition-colors"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5Z" />
                  </svg>
                </motion.a>

                {/* YouTube */}
                <motion.a
                  whileHover={{ y: -2, scale: 1.12 }}
                  whileTap={{ scale: 0.92 }}
                  href="#video"
                  onClick={(e) => {
                    e.preventDefault();
                    setVideoModalOpen(true);
                  }}
                  aria-label="YouTube"
                  className="hover:text-[#9AD519] transition-colors"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.5 31.5 0 0 0 0 12a31.5 31.5 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.5 31.5 0 0 0 24 12a31.5 31.5 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
                  </svg>
                </motion.a>

                {/* TikTok */}
                <motion.a
                  whileHover={{ y: -2, scale: 1.12 }}
                  whileTap={{ scale: 0.92 }}
                  href="#video"
                  onClick={(e) => {
                    e.preventDefault();
                    setVideoModalOpen(true);
                  }}
                  aria-label="TikTok"
                  className="hover:text-[#9AD519] transition-colors"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1Z" />
                  </svg>
                </motion.a>
              </div>
            </div>
          </div>

          {/* Bottom Copyright Bar */}
          <div className="pt-6 flex items-center justify-between gap-4 text-[11px] text-white/60">
            <span>© 2025 Bar Nunn Customs. All rights reserved.</span>
          </div>
        </div>
      </footer>
      </PageTransitionWrapper>

      {/* =====================================================================
          MODAL 1: SERVICE DETAIL & 4K INSPECTOR MODAL
         ===================================================================== */}
      <AnimatePresence>
        {selectedService && (
          <motion.div
            key="service-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setSelectedService(null)}
          >
            <motion.div
              key="service-modal-panel"
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.34, ease: AUTO_EASE }}
              className="bg-[#141412] text-white border border-white/10 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="grid grid-cols-1 sm:grid-cols-12">
                <div className="sm:col-span-5 bg-black relative min-h-[200px] sm:min-h-[260px] overflow-hidden">
                  <img
                    src={cachedSrc(currentPage === 'services' ? selectedService.servicePageImage4k : selectedService.image4k)}
                    alt={selectedService.title}
                    loading="eager"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141412] via-transparent to-transparent sm:hidden" />
                </div>

                <div className="sm:col-span-7 p-6 sm:p-7 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-[#9AD519] inline-block" />
                        <span className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#9AD519]">
                          BAR NUNN CUSTOMS 4K SPECIFICATION
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedService(null)}
                        aria-label="Close service details"
                        className="text-white/60 hover:text-white p-1 cursor-pointer transition-colors"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <h3 className="mt-2 font-display text-[44px] leading-[0.9] uppercase text-white">
                      {selectedService.title}
                      <span className="text-[#9AD519]">.</span>
                    </h3>
                    <div className="mt-1 text-[13px] font-semibold text-white/80">
                      {selectedService.tagline}
                    </div>

                    <p className="mt-3 text-[13px] leading-relaxed text-white/65">
                      {selectedService.description}
                    </p>

                    <ul className="mt-4 space-y-2">
                      {selectedService.specs.map((spec) => (
                        <li key={spec} className="flex items-center gap-2.5 text-[12.5px] text-white/85">
                          <Check className="w-4 h-4 text-[#9AD519] shrink-0" />
                          <span>{spec}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-5 pt-4 border-t border-white/10 flex items-center gap-4 text-[12px] text-white/60">
                      <span>{selectedService.warranty}</span>
                      <span aria-hidden="true">·</span>
                      <span>{selectedService.turnaround}</span>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                      {SERVICES.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setSelectedService(s)}
                          className={`px-2.5 py-1 rounded text-[11px] font-medium whitespace-nowrap cursor-pointer transition-colors ${
                            s.id === selectedService.id
                              ? 'bg-white/15 text-white'
                              : 'text-white/50 hover:text-white'
                          }`}
                        >
                          {s.title}
                        </button>
                      ))}
                    </div>

                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => openQuoteWithService(selectedService.title)}
                      className="bg-[#9AD519] hover:bg-[#a9e822] text-[#0D0E0D] font-bold text-[12.5px] px-5 py-2.5 rounded-full inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Book Package</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </motion.button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =====================================================================
          MODAL 2: GET A QUOTE / CONTACT MODAL
         ===================================================================== */}
      <AnimatePresence>
        {quoteModalOpen && (
          <motion.div
            key="quote-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setQuoteModalOpen(false)}
          >
            <motion.div
              key="quote-modal-panel"
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.34, ease: AUTO_EASE }}
              className="bg-[#141412] text-white border border-white/10 rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 sm:p-8 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 bg-[#9AD519] inline-block" />
                  <span className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#9AD519]">
                    INSTANT INSTALLATION QUOTE
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setQuoteModalOpen(false)}
                  aria-label="Close quote modal"
                  className="text-white/60 hover:text-white p-1 cursor-pointer transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <h3 className="mt-2 font-display text-[44px] leading-[0.9] uppercase">
                TRANSFORM YOUR RIDE<span className="text-[#9AD519]">.</span>
              </h3>

              {quoteSubmitted ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.35, ease: AUTO_EASE }}
                  className="mt-6 py-8 text-center space-y-4"
                >
                  <div className="w-12 h-12 rounded-full bg-[#9AD519]/20 text-[#9AD519] flex items-center justify-center mx-auto">
                    <Check className="w-6 h-6" />
                  </div>
                  <div className="text-[18px] font-bold">Quote Request Received</div>
                  <p className="text-[13px] text-white/70 max-w-sm mx-auto">
                    Thank you, <span className="text-white font-semibold">{quoteForm.name}</span>. Our lead wrap specialist will prepare a custom estimate for your{' '}
                    <span className="text-white font-semibold">{quoteForm.vehicle}</span> ({quoteForm.service}).
                  </p>
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setQuoteModalOpen(false)}
                    className="mt-2 bg-[#9AD519] text-[#0D0E0D] font-bold text-[13px] px-6 py-2.5 rounded-full cursor-pointer"
                  >
                    Done
                  </motion.button>
                </motion.div>
              ) : (
                <form onSubmit={handleQuoteSubmit} className="mt-5 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[12px] font-medium text-white/75 mb-1.5">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ahmad Raza"
                        value={quoteForm.name}
                        onChange={(e) => setQuoteForm({ ...quoteForm, name: e.target.value })}
                        className="automotive-input w-full bg-white/5 border border-white/15 rounded-lg px-3.5 py-2.5 text-[13px] text-white placeholder:text-white/35 focus:outline-none focus:border-[#9AD519]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium text-white/75 mb-1.5">
                        Phone or Email *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="+1 (555) 234-5678"
                        value={quoteForm.phone}
                        onChange={(e) => setQuoteForm({ ...quoteForm, phone: e.target.value })}
                        className="automotive-input w-full bg-white/5 border border-white/15 rounded-lg px-3.5 py-2.5 text-[13px] text-white placeholder:text-white/35 focus:outline-none focus:border-[#9AD519]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[12px] font-medium text-white/75 mb-1.5">
                        Vehicle Year, Make & Model *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="2025 BMW M4 Competition"
                        value={quoteForm.vehicle}
                        onChange={(e) => setQuoteForm({ ...quoteForm, vehicle: e.target.value })}
                        className="automotive-input w-full bg-white/5 border border-white/15 rounded-lg px-3.5 py-2.5 text-[13px] text-white placeholder:text-white/35 focus:outline-none focus:border-[#9AD519]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium text-white/75 mb-1.5">
                        Primary Service
                      </label>
                      <select
                        value={quoteForm.service}
                        onChange={(e) => setQuoteForm({ ...quoteForm, service: e.target.value })}
                        className="automotive-input w-full bg-[#1C1D1B] border border-white/15 rounded-lg px-3.5 py-2.5 text-[13px] text-white focus:outline-none focus:border-[#9AD519]"
                      >
                        {SERVICES.map((s) => (
                          <option key={s.id} value={s.title}>
                            {s.title}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-white/75 mb-1.5">
                      Desired Finish / Color Notes
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Two-tone gloss black & acid lime green wrap + full front PPF..."
                      value={quoteForm.notes}
                      onChange={(e) => setQuoteForm({ ...quoteForm, notes: e.target.value })}
                      className="automotive-input w-full bg-white/5 border border-white/15 rounded-lg px-3.5 py-2 text-[13px] text-white placeholder:text-white/35 focus:outline-none focus:border-[#9AD519]"
                    />
                  </div>

                  <div className="pt-2 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setQuoteModalOpen(false)}
                      className="px-4 py-2.5 text-[13px] font-medium text-white/70 hover:text-white cursor-pointer transition-colors"
                    >
                      Cancel
                    </button>
                    <motion.button
                      type="submit"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.96 }}
                      className="group bg-[#9AD519] hover:bg-[#a9e822] text-[#0D0E0D] font-bold text-[13px] px-6 py-2.5 rounded-full inline-flex items-center gap-2 cursor-pointer transition-colors"
                    >
                      <span>Request Estimate</span>
                      <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </motion.button>
                  </div>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =====================================================================
          MODAL 3: WATCH VIDEO / 4K STUDIO SHOWREEL MODAL
         ===================================================================== */}
      <AnimatePresence>
        {videoModalOpen && (
          <motion.div
            key="video-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setVideoModalOpen(false)}
          >
            <motion.div
              key="video-modal-panel"
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.34, ease: AUTO_EASE }}
              className="bg-[#141412] text-white border border-white/10 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 bg-[#9AD519] inline-block" />
                  <span className="text-[12px] font-bold tracking-[0.14em] uppercase">
                    BAR NUNN CUSTOMS 4K STUDIO SHOWCASE
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setVideoModalOpen(false)}
                  aria-label="Close showcase modal"
                  className="text-white/60 hover:text-white p-1 cursor-pointer transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="relative aspect-video bg-black overflow-hidden">
                <img
                  src={cachedSrc('/src/assets/images/garage_wrapped_car_4k_1796704444315.jpg')}
                  alt="4K Bar Nunn Customs Detailing Bay Showcase"
                  loading="eager"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent flex flex-col justify-end p-6 sm:p-8">
                  <div className="text-[11px] font-bold tracking-[0.16em] text-[#9AD519] uppercase">
                    STAGE 01 — PRECISION PANEL DISASSEMBLY & LASER ALIGNMENT
                  </div>
                  <div className="mt-1 font-display text-[36px] sm:text-[44px] leading-none uppercase">
                    ZERO SEAMS. FACTORY FITMENT<span className="text-[#9AD519]">.</span>
                  </div>
                  <p className="mt-2 text-[13px] text-white/75 max-w-xl">
                    Every vehicle undergoes full trim, mirror, and bumper disassembly in our dust-controlled climate bay so edges wrap behind panels rather than stopping at the surface.
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =====================================================================
          MODAL 4: OUR STORY & EXPLODED 4K ENGINEERING MODAL
         ===================================================================== */}
      <AnimatePresence>
        {storyModalOpen && (
          <motion.div
            key="story-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setStoryModalOpen(false)}
          >
            <motion.div
              key="story-modal-panel"
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.34, ease: AUTO_EASE }}
              className="bg-[#141412] text-white border border-white/10 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="grid grid-cols-1 md:grid-cols-12">
                <div className="md:col-span-6 bg-white p-4 flex items-center justify-center">
                  <img
                    src={cachedSrc('/src/assets/images/exploded_wrap_car_4k_1796704442551.jpg')}
                    alt="4K Exploded Wrap Assembly Diagram"
                    loading="eager"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-auto object-contain blend-white"
                  />
                </div>
                <div className="md:col-span-6 p-6 sm:p-7 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 bg-[#9AD519] inline-block" />
                        <span className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#9AD519]">
                          THE BAR NUNN CUSTOMS STANDARD
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStoryModalOpen(false)}
                        aria-label="Close story modal"
                        className="text-white/60 hover:text-white p-1 cursor-pointer transition-colors"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <h3 className="mt-2 font-display text-[42px] leading-[0.9] uppercase">
                      BUILT BY ENTHUSIASTS<span className="text-[#9AD519]">.</span>
                    </h3>
                    <p className="mt-3 text-[13px] leading-relaxed text-white/70">
                      Over 500+ exotic, sports, and daily vehicles wrapped with a 100% client satisfaction record. We treat every bumper, fender, and mirror cap like an OEM assembly line component.
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-end gap-3">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => {
                        setStoryModalOpen(false);
                        openQuoteWithService();
                      }}
                      className="bg-[#9AD519] hover:bg-[#a9e822] text-[#0D0E0D] font-bold text-[12.5px] px-6 py-2.5 rounded-full inline-flex items-center gap-2 cursor-pointer"
                    >
                      <span>Schedule Consultation</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </motion.button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
