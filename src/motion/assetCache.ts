import { useEffect } from 'react';

/**
 * Persistent in-memory image blob & decoded-bitmap cache.
 *
 * Preloads all site 4K images once in the background after initial paint and
 * stores them as in-memory `blob:` URLs + decoded `HTMLImageElement` objects.
 * That eliminates network re-validation and image reload flashes whenever
 * switching between Home, Services, Gallery, and Contact.
 */
const SITE_IMAGES: string[] = [
  // Home page (visible first)
  '/src/assets/images/home_4k_work_wheel_caliper_1796711030820.jpg',
  '/src/assets/images/pure_4k_service_vinyl_wraps_1796708056440.jpg',
  '/src/assets/images/pure_4k_service_ppf_1796708072709.jpg',
  '/src/assets/images/pure_4k_service_custom_graphics_1796708068869.jpg',
  '/src/assets/images/pure_4k_service_powder_coating_1796708081453.jpg',
  '/src/assets/images/pure_4k_service_ceramic_coating_1796708086333.jpg',
  // Services page (high priority so switching to Services is instant)
  '/src/assets/images/services_col_01_wraps_new_4k_1796800032977.jpg',
  '/src/assets/images/services_col_02_ppf_v2_4k_1796733577971.jpg',
  '/src/assets/images/services_col_03_graphics_v2_4k_1796733575175.jpg',
  '/src/assets/images/services_col_04_powder_v2_4k_1796733579193.jpg',
  '/src/assets/images/services_col_05_ceramic_v2_4k_1796733577329.jpg',
  '/src/assets/images/exact_4k_service_01_vinyl_car_1796709977321.jpg',
  '/src/assets/images/fixed_4k_service_02_ppf_roll_1796711029414.jpg',
  '/src/assets/images/exact_4k_service_03_custom_car_1796709982902.jpg',
  '/src/assets/images/exact_4k_service_04_powder_wheel_1796709982867.jpg',
  '/src/assets/images/exact_4k_service_05_ceramic_bottle_1796709984020.jpg',
  '/src/assets/images/services_bottom_cta_headlight_4k_1796800667494.jpg',
  // Contact page (high priority so switching to Contact is instant)
  '/src/assets/images/contact_4k_dark_map_1796711071779.jpg',
  '/assets/aistudio/image_9f4b62c2.png',
  // Home reviews, footer & Gallery
  '/src/assets/images/home_4k_reviews_rear_car_1796711031688.jpg',
  '/src/assets/images/pure_4k_avatar_ahmad_1796708065580.jpg',
  '/src/assets/images/footer_4k_car_silhouette_1796711072479.jpg',
  '/src/assets/images/gallery_card_01_bmw_m4_black_4k_1796800669902.jpg',
  '/src/assets/images/gallery_card_03_bmw_m3_graphics_4k_1796800672846.jpg',
  '/src/assets/images/gallery_card_06_supra_lime_wrap_4k_1796800675591.jpg',
  '/src/assets/images/gallery_showreel_supercar_4k_1796800674943.jpg',
  '/src/assets/images/garage_wrapped_car_4k_1796704444315.jpg',
  '/src/assets/images/exploded_wrap_car_4k_1796704442551.jpg',
];

const blobUrlCache = new Map<string, string>();
const decodedImageCache = new Map<string, HTMLImageElement>();
let preloadStarted = false;

async function preloadSingleImage(url: string): Promise<void> {
  if (blobUrlCache.has(url)) return;
  try {
    const res = await fetch(url, { cache: 'force-cache' });
    if (!res.ok) return;
    const blob = await res.blob();
    const objectUrl = URL.createObjectURL(blob);
    blobUrlCache.set(url, objectUrl);

    const img = new Image();
    img.src = objectUrl;
    if (typeof img.decode === 'function') {
      await img.decode().catch(() => {});
    }
    decodedImageCache.set(url, img);
  } catch {
    // Fall back silently to original URL
  }
}

export function preloadSiteImages(): void {
  if (preloadStarted || typeof window === 'undefined') return;
  preloadStarted = true;

  // Load in fast parallel batches of 6 so every page's images become RAM-cached
  // immediately without starving initial paint.
  const runBatches = async () => {
    const batchSize = 6;
    for (let i = 0; i < SITE_IMAGES.length; i += batchSize) {
      const batch = SITE_IMAGES.slice(i, i + batchSize);
      await Promise.all(batch.map(preloadSingleImage));
    }
  };

  void runBatches();
}

/**
 * Returns the instant in-memory blob URL if already cached, otherwise the original URL.
 */
export function cachedSrc(url: string): string {
  return blobUrlCache.get(url) ?? url;
}

const SITE_VIDEOS: string[] = [
  '/assets/aistudio/Unveiling_wrapped_luxury_car_ab21a9fc_1080p__1__9964036f.mp4',
  '/assets/aistudio/Car_accelerating_at_high_speed_53b55d71_1080p_9d6849fe.mp4',
  '/assets/aistudio/Technicians_installing_car_prote__ed0b6f79_1080p_1321d821.mp4',
  '/assets/aistudio/Painter_spraying_red_car_b67e26ee_1080p_3280571f.mp4',
  '/assets/aistudio/Detailer_applying_coating_to_car_e4221a7c_1080p_7ca3db6b.mp4',
];

const videoBlobCache = new Map<string, string>();
let videoPreloadStarted = false;

async function preloadSingleVideo(url: string): Promise<void> {
  if (videoBlobCache.has(url)) return;
  try {
    const res = await fetch(url, { cache: 'force-cache' });
    if (!res.ok) return;
    const blob = await res.blob();
    videoBlobCache.set(url, URL.createObjectURL(blob));
  } catch {
    // Fall back silently to original video URL
  }
}

/**
 * Warms all site hero/section MP4 videos sequentially in the background after
 * the active hero video has begun playing, so switching pages starts videos instantly.
 */
export function preloadSiteVideos(skipUrl?: string): void {
  if (videoPreloadStarted || typeof window === 'undefined') return;
  videoPreloadStarted = true;

  const queue = skipUrl
    ? [...SITE_VIDEOS.filter((v) => v !== skipUrl), skipUrl]
    : [...SITE_VIDEOS];

  const runSequential = async () => {
    for (const url of queue) {
      await preloadSingleVideo(url);
    }
  };

  void runSequential();
}

export function cachedVideoSrc(url: string): string {
  return videoBlobCache.get(url) ?? url;
}

export function usePreloadSiteImages(): void {
  useEffect(() => {
    preloadSiteImages();
  }, []);
}
