"use client";

import { motion } from "framer-motion";
import { X, Filter, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import TouchButton from "./touch-button";
import { cn } from "@/lib/utils";

interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title?: string;
  showApply?: boolean;
  onApply?: () => void;
}

const BottomSheet = ({
  isOpen,
  onClose,
  children,
  title = "Filters",
  showApply = true,
  onApply,
}: BottomSheetProps) => {
  const handleApply = () => {
    if (onApply) onApply();
    onClose();
  };

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/50 z-50 lg:hidden"
        />
      )}

      {/* Bottom Sheet */}
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: isOpen ? 0 : "100%" }}
        transition={{ type: "spring", damping: 30, stiffness: 300 }}
        className={cn(
          "fixed bottom-0 left-0 right-0 z-50 bg-background rounded-t-3xl shadow-2xl max-h-[90vh] flex flex-col lg:hidden",
          !isOpen && "pointer-events-none"
        )}
      >
        {/* Handle Bar */}
        <div className="flex justify-center py-3 border-b border-border">
          <div className="w-12 h-1.5 bg-muted rounded-full" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <SlidersHorizontal className="w-5 h-5 text-primary" />
            </div>
            <h2 className="text-lg font-bold">{title}</h2>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="rounded-full"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Content - Scrollable */}
        <div className="flex-1 overflow-y-auto px-4 py-6">{children}</div>

        {/* Footer with Apply Button */}
        {showApply && (
          <div className="border-t border-border bg-background/95 backdrop-blur-sm">
            <div className="px-4 py-4 flex gap-3">
              <Button
                variant="outline"
                onClick={onClose}
                className="flex-1 min-h-[48px]"
              >
                Cancel
              </Button>
              <TouchButton
                variant="primary"
                onClick={handleApply}
                className="flex-1"
              >
                <Filter className="w-4 h-4 mr-2" />
                Apply Filters
              </TouchButton>
            </div>
          </div>
        )}
      </motion.div>
    </>
  );
};

export default BottomSheet;
