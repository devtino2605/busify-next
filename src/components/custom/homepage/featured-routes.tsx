"use client";

import {
  MapPin,
  ArrowRight,
  TrendingUp,
  Clock,
  DollarSign,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";

interface Route {
  id: string;
  from: string;
  to: string;
  image: string;
  price: number;
  duration: string;
  trips: number;
  trending: boolean;
  discount?: number;
}

const popularRoutes: Route[] = [
  {
    id: "1",
    from: "Ho Chi Minh",
    to: "Da Lat",
    image: "/bus-photo.jpg",
    price: 150000,
    duration: "6h 30m",
    trips: 25,
    trending: true,
    discount: 20,
  },
  {
    id: "2",
    from: "Hanoi",
    to: "Ha Long",
    image: "/bus-photo.jpg",
    price: 120000,
    duration: "3h 45m",
    trips: 18,
    trending: true,
  },
  {
    id: "3",
    from: "Da Nang",
    to: "Hoi An",
    image: "/bus-photo.jpg",
    price: 80000,
    duration: "1h 15m",
    trips: 30,
    trending: false,
  },
  {
    id: "4",
    from: "Hanoi",
    to: "Sapa",
    image: "/bus-photo.jpg",
    price: 200000,
    duration: "5h 30m",
    trips: 12,
    trending: true,
    discount: 15,
  },
];

const FeaturedRoutes = () => {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("vi-VN").format(price);
  };

  return (
    <section className="py-16 bg-background">
      <div className="max-w-7xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex justify-between items-center mb-12"
        >
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
              🔥 Popular Routes
            </h2>
            <p className="text-lg text-muted-foreground">
              Most booked destinations this week
            </p>
          </div>
          <Button variant="outline" asChild className="hidden md:flex">
            <Link href="/trips">
              View All Routes
              <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </Button>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {popularRoutes.map((route, index) => (
            <motion.div
              key={route.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card className="overflow-hidden group hover:shadow-2xl transition-all duration-300 hover:scale-105 cursor-pointer">
                {/* Image */}
                <div className="relative h-40 overflow-hidden">
                  <Image
                    src={route.image}
                    alt={`${route.from} to ${route.to}`}
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

                  {/* Badges */}
                  <div className="absolute top-3 left-3 flex gap-2">
                    {route.trending && (
                      <Badge className="bg-gradient-to-r from-orange-500 to-red-500 text-white border-0">
                        🔥 Hot
                      </Badge>
                    )}
                    {route.discount && (
                      <Badge className="bg-green-600 text-white border-0">
                        -{route.discount}%
                      </Badge>
                    )}
                  </div>

                  {/* Route Info */}
                  <div className="absolute bottom-3 left-3 right-3">
                    <div className="flex items-center gap-2 text-white">
                      <MapPin className="w-4 h-4 flex-shrink-0" />
                      <span className="font-bold text-sm truncate">
                        {route.from}
                      </span>
                      <ArrowRight className="w-4 h-4 flex-shrink-0" />
                      <span className="font-bold text-sm truncate">
                        {route.to}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Details */}
                <div className="p-4 space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Clock className="w-4 h-4" />
                      <span>{route.duration}</span>
                    </div>
                    <div className="text-muted-foreground">
                      {route.trips} trips/day
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs text-muted-foreground">From</div>
                      <div className="text-lg font-bold text-primary">
                        {formatPrice(route.price)}đ
                      </div>
                    </div>
                    <Button
                      size="sm"
                      className="bg-gradient-to-r from-green-600 to-emerald-600"
                    >
                      Book Now
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="text-center mt-8 md:hidden">
          <Button variant="outline" asChild>
            <Link href="/trips">
              View All Routes
              <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default FeaturedRoutes;
