"use client";

import { useState, useEffect } from "react";
import { Search, MapPin, Calendar } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useTripFilter } from "@/lib/contexts/TripFilterContext";
import { useRouter } from "next/navigation";

interface StickySearchBarProps {
  onSearchClick?: () => void;
}

const StickySearchBar = ({ onSearchClick }: StickySearchBarProps) => {
  const [isVisible, setIsVisible] = useState(false);
  const { query } = useTripFilter();
  const router = useRouter();

  useEffect(() => {
    const handleScroll = () => {
      // Show sticky bar after scrolling 300px
      setIsVisible(window.scrollY > 300);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleClick = () => {
    if (onSearchClick) {
      onSearchClick();
    } else {
      router.push("/");
    }
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -100, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="fixed top-0 left-0 right-0 z-50 lg:hidden"
        >
          <div className="border-b border-border shadow-lg backdrop-blur-lg bg-white/95 dark:bg-card/95">
            <div className="container mx-auto px-4 py-3">
              <Button
                onClick={handleClick}
                variant="outline"
                className="w-full flex items-center justify-between text-left h-auto py-3 px-4 hover:bg-accent transition-colors"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <Search className="w-5 h-5 text-primary flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    {query?.startCity && query?.endCity ? (
                      <div className="flex items-center gap-2 text-sm">
                        <span className="font-medium truncate">
                          {query.startCity}
                        </span>
                        <span className="text-muted-foreground">→</span>
                        <span className="font-medium truncate">
                          {query.endCity}
                        </span>
                      </div>
                    ) : (
                      <span className="text-muted-foreground text-sm">
                        Search for bus trips...
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {query?.departureDate && (
                    <div className="flex items-center gap-1 text-xs text-muted-foreground bg-secondary px-2 py-1 rounded">
                      <Calendar className="w-3 h-3" />
                      <span className="hidden sm:inline">
                        {new Date(query.departureDate).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                </div>
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default StickySearchBar;
