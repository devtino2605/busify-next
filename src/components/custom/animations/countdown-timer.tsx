"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock } from "lucide-react";

interface CountdownTimerProps {
  endDate: Date;
  onExpire?: () => void;
  variant?: "default" | "compact" | "badge";
  showIcon?: boolean;
}

const CountdownTimer = ({
  endDate,
  onExpire,
  variant = "default",
  showIcon = true,
}: CountdownTimerProps) => {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });
  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = new Date(endDate).getTime() - new Date().getTime();

      if (difference <= 0) {
        setIsExpired(true);
        if (onExpire) onExpire();
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((difference / 1000 / 60) % 60);
      const seconds = Math.floor((difference / 1000) % 60);

      setTimeLeft({ days, hours, minutes, seconds });
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, [endDate, onExpire]);

  if (isExpired) {
    return (
      <div className="text-sm text-red-500 font-semibold">⏰ Offer Expired</div>
    );
  }

  // Compact variant for badges/cards
  if (variant === "compact") {
    return (
      <div className="flex items-center gap-2 text-sm font-medium">
        {showIcon && <Clock className="w-4 h-4 text-orange-500" />}
        <span className="text-foreground">
          {timeLeft.days > 0 && `${timeLeft.days}d `}
          {String(timeLeft.hours).padStart(2, "0")}:
          {String(timeLeft.minutes).padStart(2, "0")}:
          {String(timeLeft.seconds).padStart(2, "0")}
        </span>
      </div>
    );
  }

  // Badge variant
  if (variant === "badge") {
    return (
      <div className="inline-flex items-center gap-1 bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 px-3 py-1 rounded-full text-xs font-bold">
        <Clock className="w-3 h-3" />
        {timeLeft.hours}h {timeLeft.minutes}m {timeLeft.seconds}s
      </div>
    );
  }

  // Default variant with animated boxes
  return (
    <div className="flex items-center gap-3">
      {showIcon && (
        <div className="p-2 bg-orange-100 dark:bg-orange-950 rounded-lg">
          <Clock className="w-5 h-5 text-orange-600" />
        </div>
      )}
      <div className="flex gap-2">
        {timeLeft.days > 0 && <TimeBox value={timeLeft.days} label="Days" />}
        <TimeBox value={timeLeft.hours} label="Hours" />
        <TimeBox value={timeLeft.minutes} label="Mins" />
        <TimeBox value={timeLeft.seconds} label="Secs" pulse />
      </div>
    </div>
  );
};

// Individual time box component
const TimeBox = ({
  value,
  label,
  pulse = false,
}: {
  value: number;
  label: string;
  pulse?: boolean;
}) => {
  return (
    <motion.div
      key={value}
      initial={{ scale: 1 }}
      animate={pulse ? { scale: [1, 1.05, 1] } : {}}
      transition={{ duration: 1, repeat: pulse ? Infinity : 0 }}
      className="flex flex-col items-center min-w-[60px]"
    >
      <div className="bg-gradient-to-br from-orange-500 to-red-500 text-white rounded-lg px-3 py-2 shadow-lg min-w-[48px] text-center">
        <AnimatePresence mode="wait">
          <motion.span
            key={value}
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="text-2xl font-bold tabular-nums"
          >
            {String(value).padStart(2, "0")}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="text-xs text-muted-foreground mt-1 font-medium">
        {label}
      </span>
    </motion.div>
  );
};

export default CountdownTimer;
