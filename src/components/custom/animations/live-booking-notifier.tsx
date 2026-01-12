"use client";

import { useEffect, useRef } from "react";
import { toast } from "@/lib/utils/toast";

interface LiveBookingNotifierProps {
  enabled?: boolean;
  minInterval?: number;
  maxInterval?: number;
}

const locations = [
  "Ho Chi Minh → Da Lat",
  "Hanoi → Ha Long",
  "Da Nang → Hoi An",
  "Hanoi → Sapa",
  "Ho Chi Minh → Vung Tau",
  "Hanoi → Ninh Binh",
  "Da Nang → Hue",
  "Ho Chi Minh → Phan Thiet",
];

const LiveBookingNotifier = ({
  enabled = true,
  minInterval = 15000, // 15 seconds
  maxInterval = 45000, // 45 seconds
}: LiveBookingNotifierProps) => {
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const showRandomBooking = () => {
      const randomLocation =
        locations[Math.floor(Math.random() * locations.length)];
      const randomCount = Math.floor(Math.random() * 3) + 1; // 1-3 people
      const timeAgo = ["just now", "1 min ago", "2 mins ago", "3 mins ago"];
      const randomTime = timeAgo[Math.floor(Math.random() * timeAgo.length)];

      showLiveBooking(randomLocation, randomCount, randomTime);

      // Schedule next notification
      const nextInterval =
        Math.random() * (maxInterval - minInterval) + minInterval;
      timeoutRef.current = setTimeout(showRandomBooking, nextInterval);
    };

    // Start first notification after initial delay
    const initialDelay = Math.random() * 10000 + 5000; // 5-15 seconds
    timeoutRef.current = setTimeout(showRandomBooking, initialDelay);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [enabled, minInterval, maxInterval]);

  return null; // This component doesn't render anything
};

export default LiveBookingNotifier;
function showLiveBooking(randomLocation: string, randomCount: number, randomTime: string) {
  throw new Error("Function not implemented.");
}

