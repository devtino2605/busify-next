"use client";

import { useEffect, useRef } from "react";

interface VideoHeroBackgroundProps {
  videoSrc: string;
  posterSrc?: string;
  className?: string;
}

const VideoHeroBackground = ({
  videoSrc,
  posterSrc,
  className = "",
}: VideoHeroBackgroundProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Simple autoplay attempt
    video.play().catch(() => {
      // Silently fail - video will show poster
    });
  }, []);

  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`}>
      <video
        ref={videoRef}
        autoPlay
        loop
        muted
        playsInline
        preload="none"
        poster={posterSrc}
        className="w-full h-full object-cover"
        style={{
          filter: "brightness(0.7) contrast(1.1) saturate(1.2)",
        }}
      >
        <source src={videoSrc} type="video/mp4" />
      </video>

      {/* Enhanced gradient overlays */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-black/70" />
      <div className="absolute inset-0 bg-gradient-to-r from-green-900/30 via-transparent to-blue-900/30" />
    </div>
  );
};

export default VideoHeroBackground;
