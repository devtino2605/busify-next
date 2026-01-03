"use client";

import { useEffect, useRef, useState } from "react";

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
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) {
      console.log("Video ref not found");
      return;
    }

    console.log("Video element found, loading:", videoSrc);

    // Ensure video plays on mount
    const playVideo = async () => {
      try {
        console.log("Attempting to play video...");
        await video.play();
        console.log("Video playing successfully!");
        setIsLoaded(true);
      } catch (error) {
        console.error("Video autoplay failed:", error);
        console.log("Showing poster instead");
        setIsLoaded(true); // Show poster if autoplay fails
      }
    };

    // Handle video loaded
    const handleLoadedData = () => {
      console.log("Video data loaded");
      playVideo();
    };

    const handleError = (e: Event) => {
      console.error("Video loading error:", e);
    };

    video.addEventListener("loadeddata", handleLoadedData);
    video.addEventListener("error", handleError);

    // Try to play immediately if already loaded
    if (video.readyState >= 2) {
      console.log("Video already loaded, playing now");
      playVideo();
    }

    return () => {
      video.removeEventListener("loadeddata", handleLoadedData);
      video.removeEventListener("error", handleError);
    };
  }, [videoSrc]);

  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`}>
      <video
        ref={videoRef}
        autoPlay
        loop
        muted
        playsInline
        poster={posterSrc}
        className={`w-full h-full object-cover transition-opacity duration-1000 ${
          isLoaded ? "opacity-100" : "opacity-0"
        }`}
        style={{
          filter: "brightness(0.7) contrast(1.1) saturate(1.2)",
        }}
      >
        <source src={videoSrc} type="video/mp4" />
        <source src={videoSrc.replace(".mp4", ".webm")} type="video/webm" />
        Your browser does not support the video tag.
      </video>

      {/* Enhanced gradient overlays */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-black/70" />
      <div className="absolute inset-0 bg-gradient-to-r from-green-900/30 via-transparent to-blue-900/30" />
    </div>
  );
};

export default VideoHeroBackground;
