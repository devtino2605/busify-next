"use client";

import { TrendingUp, MapPin, ArrowRight, Users } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface PopularRoute {
  id: string;
  from: string;
  to: string;
  bookings: number;
  trending?: boolean;
  priceFrom?: number;
}

interface PopularRoutesProps {
  routes?: PopularRoute[];
  onRouteClick?: (route: PopularRoute) => void;
  className?: string;
  maxItems?: number;
}

const defaultRoutes: PopularRoute[] = [
  {
    id: "1",
    from: "Ho Chi Minh",
    to: "Da Lat",
    bookings: 1250,
    trending: true,
    priceFrom: 150000,
  },
  {
    id: "2",
    from: "Hanoi",
    to: "Ha Long",
    bookings: 980,
    trending: true,
    priceFrom: 120000,
  },
  {
    id: "3",
    from: "Da Nang",
    to: "Hoi An",
    bookings: 850,
    priceFrom: 80000,
  },
  {
    id: "4",
    from: "Hanoi",
    to: "Sapa",
    bookings: 720,
    trending: true,
    priceFrom: 200000,
  },
  {
    id: "5",
    from: "Ho Chi Minh",
    to: "Vung Tau",
    bookings: 650,
    priceFrom: 90000,
  },
  {
    id: "6",
    from: "Hanoi",
    to: "Ninh Binh",
    bookings: 580,
    priceFrom: 100000,
  },
];

const PopularRoutes = ({
  routes = defaultRoutes,
  onRouteClick,
  className,
  maxItems = 6,
}: PopularRoutesProps) => {
  const displayRoutes = routes.slice(0, maxItems);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("vi-VN").format(price);
  };

  const formatBookings = (count: number) => {
    if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}k`;
    }
    return count.toString();
  };

  return (
    <Card className={cn("p-4 space-y-4", className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-orange-100 dark:bg-orange-950 rounded-lg">
            <TrendingUp className="w-4 h-4 text-orange-600 dark:text-orange-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold">Popular Routes</h3>
            <p className="text-xs text-muted-foreground">
              Most booked this month
            </p>
          </div>
        </div>
      </div>

      {/* Routes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {displayRoutes.map((route, index) => (
          <motion.button
            key={route.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onRouteClick?.(route)}
            className="relative group p-3 rounded-lg border border-border hover:border-primary hover:bg-accent/50 transition-all duration-200 text-left"
          >
            {/* Trending Badge */}
            {route.trending && (
              <div className="absolute -top-2 -right-2 z-10">
                <Badge className="bg-gradient-to-r from-orange-500 to-red-500 text-white border-0 text-xs px-2 py-0.5">
                  🔥 Hot
                </Badge>
              </div>
            )}

            {/* Route Info */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <MapPin className="w-3 h-3 text-green-600 flex-shrink-0" />
                <div className="flex-1 flex items-center gap-2 min-w-0">
                  <span className="text-sm font-semibold truncate">
                    {route.from}
                  </span>
                  <ArrowRight className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                  <span className="text-sm font-semibold truncate">
                    {route.to}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Users className="w-3 h-3" />
                  <span>{formatBookings(route.bookings)} bookings</span>
                </div>
                {route.priceFrom && (
                  <span className="text-primary font-semibold">
                    From {formatPrice(route.priceFrom)}đ
                  </span>
                )}
              </div>
            </div>

            {/* Hover Indicator */}
            <div className="absolute inset-0 rounded-lg border-2 border-primary opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
          </motion.button>
        ))}
      </div>

      {/* View All Link */}
      <button className="w-full text-sm text-primary hover:text-primary/80 font-medium transition-colors text-center py-2">
        View All Popular Routes →
      </button>
    </Card>
  );
};

export default PopularRoutes;
