// Lazy-loaded Framer Motion wrapper components
// This reduces initial bundle size significantly (~55KB saved)

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { MotionProps } from "framer-motion";

// Loading placeholder
const MotionFallback = ({ children }: { children?: React.ReactNode }) => (
  <div>{children}</div>
);

// Lazy load motion components
export const Motion = {
  div: dynamic<MotionProps & { children?: React.ReactNode }>(
    () => import("framer-motion").then((mod) => mod.motion.div),
    { ssr: false, loading: () => <MotionFallback /> }
  ),

  span: dynamic<MotionProps & { children?: React.ReactNode }>(
    () => import("framer-motion").then((mod) => mod.motion.span),
    { ssr: false, loading: () => <MotionFallback /> }
  ),

  button: dynamic<MotionProps & { children?: React.ReactNode }>(
    () => import("framer-motion").then((mod) => mod.motion.button),
    { ssr: false, loading: () => <MotionFallback /> }
  ),

  section: dynamic<MotionProps & { children?: React.ReactNode }>(
    () => import("framer-motion").then((mod) => mod.motion.section),
    { ssr: false, loading: () => <MotionFallback /> }
  ),

  li: dynamic<MotionProps & { children?: React.ReactNode }>(
    () => import("framer-motion").then((mod) => mod.motion.li),
    { ssr: false, loading: () => <MotionFallback /> }
  ),
};

// AnimatePresence for exit animations
export const AnimatePresence = dynamic(
  () => import("framer-motion").then((mod) => mod.AnimatePresence),
  { ssr: false }
);

// Export common animation variants
export const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
};

export const fadeIn = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};

export const slideIn = {
  initial: { x: -20, opacity: 0 },
  animate: { x: 0, opacity: 1 },
  exit: { x: 20, opacity: 0 },
};

export const scaleIn = {
  initial: { scale: 0.9, opacity: 0 },
  animate: { scale: 1, opacity: 1 },
  exit: { scale: 0.9, opacity: 0 },
};
