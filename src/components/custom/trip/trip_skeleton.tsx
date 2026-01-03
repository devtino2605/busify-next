"use client";

import { Card, CardContent } from "../../ui/card";
import { Skeleton } from "../../ui/skeleton";

const TripSkeleton = () => {
  return (
    <Card className="border-l-4 border-gray-300 animate-pulse">
      <CardContent className="p-4">
        {/* Header Row */}
        <div className="flex items-start mb-3 gap-3">
          <Skeleton className="w-10 h-10 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-24" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-6 w-20" />
            <Skeleton className="h-5 w-24" />
          </div>
        </div>

        {/* Route Row */}
        <div className="grid grid-cols-5 items-center gap-2 mb-3">
          <div className="col-span-2 space-y-2">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-3 w-24" />
          </div>
          <div className="flex justify-center">
            <Skeleton className="h-1 w-full" />
          </div>
          <div className="col-span-2 space-y-2 flex flex-col items-end">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-3 w-24" />
          </div>
        </div>

        {/* Bottom Row */}
        <div className="flex justify-between items-center">
          <div className="flex gap-3">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-3 w-16" />
          </div>
          <Skeleton className="h-7 w-20 rounded" />
        </div>

        {/* Progress bar skeleton */}
        <div className="mt-3 pt-3 border-t border-border/50">
          <div className="flex justify-between items-center mb-1">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-3 w-12" />
          </div>
          <Skeleton className="h-2 w-full rounded-full" />
        </div>
      </CardContent>
    </Card>
  );
};

export default TripSkeleton;
