"use client";

import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export interface FilterChip {
  id: string;
  label: string;
  value: string;
  type: "location" | "date" | "busModel" | "amenity" | "operator" | "seats";
}

interface FilterChipsProps {
  filters: FilterChip[];
  onRemove: (id: string) => void;
  onClearAll?: () => void;
  className?: string;
}

const FilterChips = ({
  filters,
  onRemove,
  onClearAll,
  className,
}: FilterChipsProps) => {
  if (filters.length === 0) return null;

  const getChipColor = (type: FilterChip["type"]) => {
    switch (type) {
      case "location":
        return "bg-blue-100 text-blue-700 hover:bg-blue-200 dark:bg-blue-950 dark:text-blue-300";
      case "date":
        return "bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-950 dark:text-green-300";
      case "busModel":
        return "bg-purple-100 text-purple-700 hover:bg-purple-200 dark:bg-purple-950 dark:text-purple-300";
      case "amenity":
        return "bg-orange-100 text-orange-700 hover:bg-orange-200 dark:bg-orange-950 dark:text-orange-300";
      case "operator":
        return "bg-pink-100 text-pink-700 hover:bg-pink-200 dark:bg-pink-950 dark:text-pink-300";
      case "seats":
        return "bg-cyan-100 text-cyan-700 hover:bg-cyan-200 dark:bg-cyan-950 dark:text-cyan-300";
      default:
        return "bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300";
    }
  };

  return (
    <div className={cn("space-y-3", className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-foreground">
            Active Filters
          </h3>
          <Badge variant="secondary" className="text-xs">
            {filters.length}
          </Badge>
        </div>
        {onClearAll && filters.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearAll}
            className="text-xs h-7 px-2 text-muted-foreground hover:text-foreground"
          >
            Clear All
          </Button>
        )}
      </div>

      {/* Chips */}
      <div className="flex flex-wrap gap-2">
        <AnimatePresence mode="popLayout">
          {filters.map((filter) => (
            <motion.div
              key={filter.id}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
              layout
            >
              <Badge
                className={cn(
                  "pl-3 pr-2 py-1.5 gap-2 text-xs font-medium transition-all duration-200 border-0",
                  getChipColor(filter.type)
                )}
              >
                <span className="max-w-[150px] truncate">
                  {filter.label}: {filter.value}
                </span>
                <button
                  onClick={() => onRemove(filter.id)}
                  className="ml-1 hover:bg-black/10 dark:hover:bg-white/10 rounded-full p-0.5 transition-colors"
                  aria-label={`Remove ${filter.label} filter`}
                >
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Filter count message */}
      <p className="text-xs text-muted-foreground">
        Showing results with {filters.length} active{" "}
        {filters.length === 1 ? "filter" : "filters"}
      </p>
    </div>
  );
};

export default FilterChips;
