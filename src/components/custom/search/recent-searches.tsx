"use client";

import { useState, useEffect } from "react";
import { Clock, X, TrendingUp, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export interface RecentSearch {
  id: string;
  from: string;
  to: string;
  date?: string;
  timestamp: number;
}

interface RecentSearchesProps {
  maxItems?: number;
  onSearchClick?: (search: RecentSearch) => void;
  className?: string;
}

const STORAGE_KEY = "busify_recent_searches";

const RecentSearches = ({
  maxItems = 5,
  onSearchClick,
  className,
}: RecentSearchesProps) => {
  const [searches, setSearches] = useState<RecentSearch[]>([]);

  useEffect(() => {
    // Load from localStorage
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setSearches(parsed.slice(0, maxItems));
      } catch (error) {
        console.error("Failed to parse recent searches:", error);
      }
    }
  }, [maxItems]);

  const handleRemove = (id: string) => {
    const updated = searches.filter((s) => s.id !== id);
    setSearches(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const handleClearAll = () => {
    setSearches([]);
    localStorage.removeItem(STORAGE_KEY);
  };

  const handleSearchClick = (search: RecentSearch) => {
    onSearchClick?.(search);
  };

  if (searches.length === 0) {
    return null;
  }

  return (
    <Card className={cn("p-4 space-y-3", className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-muted-foreground" />
          <h3 className="text-sm font-semibold">Recent Searches</h3>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleClearAll}
          className="h-7 text-xs text-muted-foreground hover:text-foreground"
        >
          Clear All
        </Button>
      </div>

      {/* Search List */}
      <div className="space-y-2">
        <AnimatePresence mode="popLayout">
          {searches.map((search, index) => (
            <motion.div
              key={search.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20, height: 0 }}
              transition={{
                type: "spring",
                stiffness: 500,
                damping: 30,
                delay: index * 0.05,
              }}
              layout
            >
              <button
                onClick={() => handleSearchClick(search)}
                className="w-full group relative flex items-center gap-3 p-3 rounded-lg border border-border hover:border-primary hover:bg-accent/50 transition-all duration-200"
              >
                {/* Icon */}
                <div className="p-2 bg-secondary rounded-lg group-hover:bg-primary/10 transition-colors">
                  <MapPin className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>

                {/* Search Details */}
                <div className="flex-1 text-left min-w-0">
                  <div className="flex items-center gap-2 text-sm font-medium truncate">
                    <span className="truncate">{search.from}</span>
                    <span className="text-muted-foreground flex-shrink-0">
                      →
                    </span>
                    <span className="truncate">{search.to}</span>
                  </div>
                  {search.date && (
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {search.date}
                    </p>
                  )}
                </div>

                {/* Remove Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemove(search.id);
                  }}
                  className="p-1 opacity-0 group-hover:opacity-100 hover:bg-destructive/10 rounded-full transition-all"
                  aria-label="Remove search"
                >
                  <X className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                </button>
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </Card>
  );
};

// Helper function to add search to recent
export const addRecentSearch = (
  search: Omit<RecentSearch, "id" | "timestamp">
) => {
  const stored = localStorage.getItem(STORAGE_KEY);
  let searches: RecentSearch[] = [];

  if (stored) {
    try {
      searches = JSON.parse(stored);
    } catch (error) {
      console.error("Failed to parse recent searches:", error);
    }
  }

  // Create new search with ID and timestamp
  const newSearch: RecentSearch = {
    ...search,
    id: `${Date.now()}-${Math.random()}`,
    timestamp: Date.now(),
  };

  // Remove duplicates (same from and to)
  searches = searches.filter(
    (s) => !(s.from === newSearch.from && s.to === newSearch.to)
  );

  // Add to beginning and limit to 10
  searches.unshift(newSearch);
  searches = searches.slice(0, 10);

  localStorage.setItem(STORAGE_KEY, JSON.stringify(searches));
};

export default RecentSearches;
