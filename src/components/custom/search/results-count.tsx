"use client";

import { Bus, Filter, TrendingUp, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface ResultsCountProps {
  totalResults: number;
  filteredResults: number;
  isFiltered?: boolean;
  isLoading?: boolean;
  searchQuery?: string;
  className?: string;
  showTrending?: boolean;
  trendingPercent?: number;
}

const ResultsCount = ({
  totalResults,
  filteredResults,
  isFiltered = false,
  isLoading = false,
  searchQuery,
  className,
  showTrending = false,
  trendingPercent,
}: ResultsCountProps) => {
  const hasResults = filteredResults > 0;
  const showingAll = filteredResults === totalResults;

  // Format numbers with commas
  const formatNumber = (num: number) => {
    return new Intl.NumberFormat("en-US").format(num);
  };

  // Get trending message
  const getTrendingMessage = () => {
    if (!trendingPercent) return null;
    if (trendingPercent > 0) {
      return `${trendingPercent}% more than last week`;
    } else if (trendingPercent < 0) {
      return `${Math.abs(trendingPercent)}% less than last week`;
    }
    return null;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "flex flex-wrap items-center gap-3 p-4 rounded-lg border bg-card",
        className
      )}
    >
      {/* Icon */}
      <div
        className={cn(
          "p-2 rounded-lg transition-colors",
          hasResults
            ? "bg-primary/10 text-primary"
            : "bg-gray-100 dark:bg-gray-800 text-muted-foreground"
        )}
      >
        {isLoading ? (
          <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        ) : hasResults ? (
          <Bus className="w-5 h-5" />
        ) : (
          <AlertCircle className="w-5 h-5" />
        )}
      </div>

      {/* Text Content */}
      <div className="flex-1 min-w-0">
        {isLoading ? (
          <div className="space-y-2">
            <div className="h-5 w-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
            <div className="h-4 w-48 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
          </div>
        ) : hasResults ? (
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-lg font-semibold">
                {formatNumber(filteredResults)}{" "}
                {filteredResults === 1 ? "Trip" : "Trips"} Found
              </h3>
              {isFiltered && !showingAll && (
                <Badge variant="secondary" className="text-xs">
                  <Filter className="w-3 h-3 mr-1" />
                  Filtered
                </Badge>
              )}
              {showTrending && trendingPercent !== undefined && (
                <Badge
                  variant={trendingPercent > 0 ? "default" : "secondary"}
                  className={cn(
                    "text-xs",
                    trendingPercent > 0 &&
                      "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400"
                  )}
                >
                  <TrendingUp className="w-3 h-3 mr-1" />
                  {trendingPercent > 0 ? "+" : ""}
                  {trendingPercent}%
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground mt-0.5">
              {searchQuery ? (
                <>
                  Showing results for <strong>&quot;{searchQuery}&quot;</strong>
                </>
              ) : isFiltered && !showingAll ? (
                <>from {formatNumber(totalResults)} total available trips</>
              ) : (
                <>All available trips</>
              )}
              {showTrending && getTrendingMessage() && (
                <span className="ml-1">• {getTrendingMessage()}</span>
              )}
            </p>
          </div>
        ) : (
          <div>
            <h3 className="text-lg font-semibold">No Trips Found</h3>
            <p className="text-sm text-muted-foreground mt-0.5">
              {searchQuery ? (
                <>
                  No results for <strong>&quot;{searchQuery}&quot;</strong>
                </>
              ) : (
                <>Try adjusting your filters or search criteria</>
              )}
            </p>
          </div>
        )}
      </div>

      {/* Quick Stats (Optional) */}
      {hasResults && !isLoading && (
        <div className="hidden md:flex items-center gap-4 text-sm">
          <div className="text-center px-3 py-1 rounded-md bg-accent/50">
            <div className="font-bold text-primary">
              {formatNumber(filteredResults)}
            </div>
            <div className="text-xs text-muted-foreground">Available</div>
          </div>
          {isFiltered && !showingAll && (
            <div className="text-center px-3 py-1 rounded-md bg-accent/30">
              <div className="font-bold text-muted-foreground">
                {formatNumber(totalResults - filteredResults)}
              </div>
              <div className="text-xs text-muted-foreground">Filtered Out</div>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
};

export default ResultsCount;
