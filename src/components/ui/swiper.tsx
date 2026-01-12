// Lazy-loaded Swiper wrapper component
// This reduces initial bundle size significantly (~40KB saved)

import dynamic from "next/dynamic";
import type { SwiperProps } from "swiper/react";

// Loading skeleton for swiper
const SwiperSkeleton = () => (
  <div className="w-full h-64 bg-gray-200 dark:bg-gray-800 animate-pulse rounded-lg" />
);

// Lazy load Swiper
export const Swiper = dynamic<SwiperProps>(
  () => import("swiper/react").then((mod) => mod.Swiper),
  {
    ssr: false,
    loading: () => <SwiperSkeleton />,
  }
);

export const SwiperSlide = dynamic(
  () => import("swiper/react").then((mod) => mod.SwiperSlide),
  { ssr: false }
);

// Export modules
export { Navigation, Pagination, Autoplay, Thumbs } from "swiper/modules";

// Export types
export type { Swiper as SwiperType } from "swiper";
