"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, MapPin, Bus } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import TripItem from "@/components/custom/trip/trip_item";
import { TripItemProps } from "@/lib/data/trip";
import LocaleText from "@/components/custom/locale_text";

interface RegionTabsProps {
  northTrips: TripItemProps[];
  centralTrips: TripItemProps[];
  southTrips: TripItemProps[];
}

const RegionTabs = ({
  northTrips,
  centralTrips,
  southTrips,
}: RegionTabsProps) => {
  const [activeRegion, setActiveRegion] = useState("north");

  const regions = [
    {
      id: "north",
      name: "north",
      description: "Mountains & Heritage",
      cities: ["Hanoi", "Ha Long", "Sapa", "Ninh Binh"],
      trips: northTrips.slice(0, 3),
      image: "/images/regions/north.jpg",
      lightBg: "bg-sky-50 dark:bg-sky-950/30",
    },
    {
      id: "central",
      name: "central",
      description: "Beaches & History",
      cities: ["Da Nang", "Hoi An", "Hue", "Nha Trang"],
      trips: centralTrips.slice(0, 3),
      image: "/images/regions/central.jpeg",
      lightBg: "bg-amber-50 dark:bg-amber-950/30",
    },
    {
      id: "south",
      name: "south",
      description: "Cities & Delta",
      cities: ["Ho Chi Minh", "Da Lat", "Vung Tau", "Can Tho"],
      trips: southTrips.slice(0, 3),
      image: "/images/regions/south.jpg",
      lightBg: "bg-emerald-50 dark:bg-emerald-950/30",
    },
  ];

  const activeRegionData = regions.find((r) => r.id === activeRegion)!;

  return (
    <div className="w-full space-y-4 sm:space-y-6">
      {/* Region Selector - Horizontal scroll on mobile, grid on desktop */}
      <div className="flex md:grid md:grid-cols-3 gap-3 sm:gap-4 overflow-x-auto pb-2 md:pb-0 snap-x snap-mandatory scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0">
        {regions.map((region) => {
          const isActive = activeRegion === region.id;
          return (
            <div
              key={region.id}
              className="flex-shrink-0 w-[75vw] sm:w-[45vw] md:w-auto snap-center"
            >
              <Card
                onClick={() => setActiveRegion(region.id)}
                className={`relative cursor-pointer overflow-hidden h-28 sm:h-32 md:h-40 transition-all duration-300 active:scale-[0.98] ${
                  isActive
                    ? "ring-2 ring-offset-1 sm:ring-offset-2 ring-offset-background ring-primary shadow-xl"
                    : "shadow-md md:hover:shadow-lg"
                }`}
              >
                {/* Background Image */}
                <Image
                  src={region.image}
                  alt={region.name}
                  fill
                  sizes="(max-width: 768px) 75vw, 33vw"
                  className={`object-cover transition-all duration-500 ${
                    isActive ? "scale-105" : "scale-100"
                  }`}
                />

                {/* Overlay */}
                <div
                  className={`absolute inset-0 transition-all duration-300 ${
                    isActive ? "bg-black/40" : "bg-black/50"
                  }`}
                />

                {/* Content */}
                <div className="absolute inset-0 p-3 sm:p-4 md:p-5 flex flex-col justify-between text-white">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-lg sm:text-xl md:text-2xl drop-shadow-lg truncate">
                        <LocaleText string={region.name} name="Home" />
                      </h3>
                      <p className="text-xs sm:text-sm text-white/80 drop-shadow truncate">
                        {region.description}
                      </p>
                    </div>

                    {/* Trip Count */}
                    <Badge className="bg-white/20 backdrop-blur-sm text-white border-white/30 text-xs sm:text-sm px-2 sm:px-3 py-0.5 sm:py-1 flex-shrink-0">
                      {region.trips.length}
                    </Badge>
                  </div>

                  {/* Cities - Show fewer on mobile */}
                  <div className="flex flex-wrap gap-1.5 sm:gap-2">
                    {region.cities.slice(0, 2).map((city) => (
                      <span
                        key={city}
                        className="text-[10px] sm:text-xs px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full bg-white/20 backdrop-blur-sm"
                      >
                        {city}
                      </span>
                    ))}
                    <span className="hidden sm:inline-flex text-xs px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-sm">
                      {region.cities[2]}
                    </span>
                    {region.cities.length > 3 && (
                      <span className="text-[10px] sm:text-xs px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full bg-white/20 backdrop-blur-sm">
                        +{region.cities.length - 2}
                      </span>
                    )}
                  </div>
                </div>

                {/* Active Indicator */}
                {isActive && (
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-primary animate-slideIn" />
                )}
              </Card>
            </div>
          );
        })}
      </div>

      {/* Scroll indicator dots for mobile */}
      <div className="flex md:hidden justify-center gap-1.5">
        {regions.map((region) => (
          <button
            key={region.id}
            onClick={() => setActiveRegion(region.id)}
            className={`w-2 h-2 rounded-full transition-all ${
              activeRegion === region.id
                ? "bg-primary w-6"
                : "bg-muted-foreground/30"
            }`}
            aria-label={`Select ${region.name}`}
          />
        ))}
      </div>

      {/* Trips Content */}
      <div key={activeRegion} className="animate-fadeIn">
        {activeRegionData.trips.length === 0 ? (
          /* Empty State */
          <Card
            className={`p-4 sm:p-6 md:p-8 ${activeRegionData.lightBg} border-dashed`}
          >
            <div className="flex flex-col items-center text-center gap-3 sm:gap-4">
              <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-muted flex items-center justify-center">
                <Bus className="w-6 h-6 sm:w-8 sm:h-8 text-muted-foreground" />
              </div>
              <div>
                <h4 className="font-semibold text-base sm:text-lg mb-1">
                  No trips available
                </h4>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Check back later for trips in{" "}
                  <LocaleText string={activeRegionData.name} name="Home" />
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="sm:size-default"
                asChild
              >
                <Link href="/trips">
                  <MapPin className="w-4 h-4 mr-2" />
                  Browse All Trips
                </Link>
              </Button>
            </div>
          </Card>
        ) : (
          /* Trips Grid - Show 4 on mobile, 6 on desktop */
          <div className="space-y-3 sm:space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {activeRegionData.trips.slice(0, 4).map((trip, index) => (
                <div
                  key={trip.trip_id}
                  className="animate-fadeInUp sm:block"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <TripItem trip={trip} />
                </div>
              ))}
              {/* Show 5th and 6th trip only on tablet+ */}
              {activeRegionData.trips.slice(4, 6).map((trip, index) => (
                <div
                  key={trip.trip_id}
                  className="hidden sm:block animate-fadeInUp"
                  style={{ animationDelay: `${(index + 4) * 50}ms` }}
                >
                  <TripItem trip={trip} />
                </div>
              ))}
            </div>

            {/* View More - Adjusted count for mobile */}
            {activeRegionData.trips.length > 4 && (
              <div className="text-center pt-2 sm:pt-4">
                <Button
                  variant="outline"
                  size="sm"
                  className="sm:size-default"
                  asChild
                >
                  <Link href={`/trips?region=${activeRegion}`}>
                    <span className="sm:hidden">
                      View {activeRegionData.trips.length - 4} More
                    </span>
                    <span className="hidden sm:inline">
                      View {activeRegionData.trips.length - 6} More Trips
                    </span>
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideIn {
          from {
            transform: scaleX(0);
            transform-origin: left;
          }
          to {
            transform: scaleX(1);
            transform-origin: left;
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out forwards;
        }

        .animate-fadeInUp {
          animation: fadeInUp 0.3s ease-out forwards;
          opacity: 0;
        }

        .animate-slideIn {
          animation: slideIn 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }
      `}</style>
    </div>
  );
};

export default RegionTabs;
