"use client";

import { SearchX, Filter, MapPin, Calendar, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export type EmptyStateType =
  | "no-results"
  | "no-filters"
  | "no-location"
  | "no-date"
  | "error";

interface EmptyStateProps {
  type?: EmptyStateType;
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  className?: string;
  suggestions?: string[];
  onSuggestionClick?: (suggestion: string) => void;
}

const emptyStateConfig = {
  "no-results": {
    icon: SearchX,
    defaultTitle: "No Trips Found",
    defaultDescription:
      "We couldn't find any trips matching your search criteria. Try adjusting your filters or search for different dates.",
    defaultAction: "Clear Filters",
    defaultSecondaryAction: "View Popular Routes",
    color: "text-blue-600 dark:text-blue-400",
    bgColor: "bg-blue-100 dark:bg-blue-950",
  },
  "no-filters": {
    icon: Filter,
    defaultTitle: "No Filters Applied",
    defaultDescription:
      "Start by adding some filters to narrow down your search and find the perfect trip.",
    defaultAction: "Add Filters",
    defaultSecondaryAction: null,
    color: "text-purple-600 dark:text-purple-400",
    bgColor: "bg-purple-100 dark:bg-purple-950",
  },
  "no-location": {
    icon: MapPin,
    defaultTitle: "Select Locations",
    defaultDescription:
      "Please select departure and arrival locations to search for available trips.",
    defaultAction: "Choose Locations",
    defaultSecondaryAction: "View Popular Routes",
    color: "text-green-600 dark:text-green-400",
    bgColor: "bg-green-100 dark:bg-green-950",
  },
  "no-date": {
    icon: Calendar,
    defaultTitle: "Select Travel Date",
    defaultDescription:
      "Pick a date for your journey to see available trips and their schedules.",
    defaultAction: "Select Date",
    defaultSecondaryAction: null,
    color: "text-orange-600 dark:text-orange-400",
    bgColor: "bg-orange-100 dark:bg-orange-950",
  },
  error: {
    icon: SearchX,
    defaultTitle: "Something Went Wrong",
    defaultDescription:
      "We encountered an error while searching for trips. Please try again.",
    defaultAction: "Try Again",
    defaultSecondaryAction: "Go Home",
    color: "text-red-600 dark:text-red-400",
    bgColor: "bg-red-100 dark:bg-red-950",
  },
};

const EmptyState = ({
  type = "no-results",
  title,
  description,
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
  className,
  suggestions,
  onSuggestionClick,
}: EmptyStateProps) => {
  const config = emptyStateConfig[type];
  const Icon = config.icon;

  const displayTitle = title || config.defaultTitle;
  const displayDescription = description || config.defaultDescription;
  const displayActionLabel = actionLabel || config.defaultAction;
  const displaySecondaryActionLabel =
    secondaryActionLabel || config.defaultSecondaryAction;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className={cn("w-full py-12", className)}
    >
      <Card className="p-8 md:p-12 max-w-2xl mx-auto text-center">
        {/* Icon with Animation */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
          className={cn("inline-flex p-6 rounded-full mb-6", config.bgColor)}
        >
          <Icon className={cn("w-12 h-12", config.color)} strokeWidth={1.5} />
        </motion.div>

        {/* Text Content */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-2xl font-bold mb-3">{displayTitle}</h2>
          <p className="text-muted-foreground mb-8 max-w-md mx-auto">
            {displayDescription}
          </p>
        </motion.div>

        {/* Suggestions */}
        {suggestions && suggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-8"
          >
            <div className="flex items-center justify-center gap-2 mb-4">
              <TrendingUp className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium text-muted-foreground">
                Try These Popular Searches:
              </span>
            </div>
            <div className="flex flex-wrap gap-2 justify-center">
              {suggestions.map((suggestion, index) => (
                <motion.button
                  key={index}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 + index * 0.05 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onSuggestionClick?.(suggestion)}
                  className="px-4 py-2 rounded-full border border-border hover:border-primary hover:bg-primary/5 transition-colors text-sm font-medium"
                >
                  {suggestion}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex flex-wrap gap-3 justify-center"
        >
          {onAction && (
            <Button onClick={onAction} size="lg" className="min-w-[140px]">
              {displayActionLabel}
            </Button>
          )}
          {onSecondaryAction && displaySecondaryActionLabel && (
            <Button
              onClick={onSecondaryAction}
              variant="outline"
              size="lg"
              className="min-w-[140px]"
            >
              {displaySecondaryActionLabel}
            </Button>
          )}
        </motion.div>

        {/* Decorative Elements */}
        <div className="mt-12 flex justify-center gap-2">
          {[...Array(3)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.5 + i * 0.1 }}
              className="w-2 h-2 rounded-full bg-primary/30"
            />
          ))}
        </div>
      </Card>
    </motion.div>
  );
};

export default EmptyState;

// Pre-configured empty state variants for common use cases
export const NoResultsState = (props: Partial<EmptyStateProps>) => (
  <EmptyState
    type="no-results"
    suggestions={[
      "Ho Chi Minh → Da Lat",
      "Hanoi → Ha Long",
      "Da Nang → Hoi An",
    ]}
    {...props}
  />
);

export const NoLocationState = (props: Partial<EmptyStateProps>) => (
  <EmptyState
    type="no-location"
    suggestions={["Ho Chi Minh City", "Hanoi", "Da Nang", "Da Lat"]}
    {...props}
  />
);

export const NoDateState = (props: Partial<EmptyStateProps>) => (
  <EmptyState type="no-date" {...props} />
);

export const ErrorState = (props: Partial<EmptyStateProps>) => (
  <EmptyState type="error" {...props} />
);
