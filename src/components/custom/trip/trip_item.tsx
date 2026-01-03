"use client";

import { Card, CardContent } from "../../ui/card";
import { Button } from "../../ui/button";
import { Badge } from "../../ui/badge";
import {
  Clock,
  MapPin,
  Users,
  Star,
  ArrowRight,
  TrendingUp,
  Zap,
  Wifi,
  Tv,
  Snowflake,
} from "lucide-react";
import { format } from "date-fns";
import { TripItemProps } from "@/lib/data/trip";
import Link from "next/link";
import LocaleText from "../locale_text";
import Image from "next/image";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  getCurrentPromotionCampaigns,
  type PromotionCampaign,
  calculateDiscountedPrice,
  getBestPromotionCampaign,
} from "@/lib/data/promotion";

const TripItem = ({ trip }: { trip: TripItemProps }) => {
  const [campaigns, setCampaigns] = useState<PromotionCampaign[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCampaigns = async () => {
      try {
        const apiCampaigns = await getCurrentPromotionCampaigns();
        setCampaigns(apiCampaigns);
      } catch (error) {
        console.error("Failed to fetch promotion campaigns:", error);
        setCampaigns([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCampaigns();
  }, []);

  const bestCampaign = getBestPromotionCampaign(campaigns, trip.price_per_seat);
  const { discountedPrice, discountAmount } = bestCampaign
    ? calculateDiscountedPrice(trip.price_per_seat, bestCampaign)
    : { discountedPrice: trip.price_per_seat, discountAmount: 0 };

  const getAvailabilityColor = (seats: number) => {
    if (seats <= 5) return "bg-red-100 text-red-700";
    if (seats <= 10) return "bg-yellow-100 text-yellow-700";
    return "bg-green-100 text-green-700";
  };

  const getAvailabilityText = (seats: number) => {
    if (seats <= 5)
      return <LocaleText string="fewSeats" name="Trips.tripItem" />;
    if (seats <= 10)
      return <LocaleText string="limitedSeats" name="Trips.tripItem" />;
    return <LocaleText string="availableSeats" name="Trips.tripItem" />;
  };

  // Parse ISO 8601 format dates properly and convert to VN time (UTC+7)
  const departureDateObj = new Date(trip.departure_time);
  const arrivalDateObj = new Date(trip.arrival_time);

  // Format the times
  const departure_time = departureDateObj.toLocaleString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const arrival_time = arrivalDateObj.toLocaleString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  // Calculate duration correctly
  const trip_duration_minutes = Math.abs(
    (arrivalDateObj.getTime() - departureDateObj.getTime()) / 60000
  );
  const hours = Math.floor(trip_duration_minutes / 60);
  const minutes = Math.round(trip_duration_minutes % 60);
  const duration = minutes === 0 ? `${hours}h` : `${hours}h${minutes}m`;

  // Format the dates
  const departureDate = format(departureDateObj, "dd/MM");

  // Determine if trip is popular (based on available seats)
  const isPopular = trip.available_seats <= 10 && trip.available_seats > 5;
  const isLimited = trip.available_seats <= 5;
  const hasBestDeal =
    discountAmount > 0 && discountAmount >= trip.price_per_seat * 0.15; // 15% or more

  return (
    <motion.div
      whileHover={{ y: -8, scale: 1.02 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className="relative group"
    >
      <Card
        className={`hover:shadow-2xl transition-all duration-300 border-l-4 overflow-hidden relative ${
          trip.available_seats < 1
            ? "border-gray-500"
            : trip.available_seats <= 10
            ? "border-yellow-500"
            : "border-green-500"
        }`}
      >
        {/* Animated gradient overlay on hover */}
        <div className="absolute inset-0 bg-gradient-to-r from-green-500/0 via-green-500/5 to-green-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Top badges */}
        <div className="absolute top-2 right-2 flex gap-2 z-10">
          {hasBestDeal && (
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", delay: 0.2 }}
            >
              <Badge className="bg-gradient-to-r from-red-500 to-pink-500 text-white border-0 shadow-lg px-2 py-1 text-xs font-bold">
                <Zap className="w-3 h-3 mr-1" />
                BEST DEAL
              </Badge>
            </motion.div>
          )}
          {isPopular && !isLimited && (
            <Badge className="bg-gradient-to-r from-orange-500 to-yellow-500 text-white border-0 shadow-lg px-2 py-1 text-xs font-bold">
              <TrendingUp className="w-3 h-3 mr-1" />
              POPULAR
            </Badge>
          )}
          {isLimited && (
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
            >
              <Badge className="bg-gradient-to-r from-red-600 to-red-500 text-white border-0 shadow-lg px-2 py-1 text-xs font-bold">
                🔥 LIMITED
              </Badge>
            </motion.div>
          )}
        </div>

        <CardContent className="p-4 relative">
          {/* Header Row - Compact */}
          <div className="flex items-start mb-3 gap-3">
            {/* Avatar */}
            {trip.operator_avatar && (
              <Image
                src={trip.operator_avatar}
                alt={trip.operator_name}
                width={40}
                height={40}
                className="w-10 h-10 rounded-full object-cover flex-shrink-0 border border-gray-200"
              />
            )}

            {/* Info */}
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-bold text-foreground mb-1 truncate">
                {trip.operator_name}
              </h3>
              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {departureDate}
                </span>
                <span className="flex items-center gap-1">
                  <Star className="w-3 h-3 text-yellow-400 fill-current" />
                  {trip.average_rating}
                </span>
              </div>
              <div className="flex gap-2 text-gray-400">
                {trip.amenities?.wifi && <Wifi className="w-3 h-3" />}
                {trip.amenities?.air_conditioner && (
                  <Snowflake className="w-3 h-3" />
                )}
                {trip.amenities?.tv && <Tv className="w-3 h-3" />}
              </div>
            </div>

            {/* Price + Seats */}
            <div className="flex flex-col items-end gap-1">
              <Badge
                className={`${getAvailabilityColor(
                  trip.available_seats
                )} text-xs px-2 py-1`}
              >
                {getAvailabilityText(trip.available_seats)}
              </Badge>

              {/* Price Display Logic */}
              <div className="text-right">
                {discountAmount > 0 ? (
                  <>
                    <p className="text-sm text-red-500 line-through">
                      {new Intl.NumberFormat("vi-VN").format(
                        trip.price_per_seat
                      )}
                      đ
                    </p>
                    <p className="text-lg font-bold text-primary">
                      {new Intl.NumberFormat("vi-VN").format(discountedPrice)}đ
                    </p>
                  </>
                ) : (
                  <p className="text-lg font-bold text-primary">
                    {new Intl.NumberFormat("vi-VN").format(trip.price_per_seat)}
                    đ
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Route Row - Ultra Compact */}
          <div className="grid grid-cols-5 items-center gap-2 mb-3">
            <div className="col-span-2 text-left">
              <p className="text-sm font-semibold text-secondary-foreground">
                {departure_time}
              </p>
              {trip.route.start_city && (
                <p className="text-xs font-bold text-gray-700 truncate">
                  {trip.route.start_city}
                </p>
              )}
              <p className="text-xs text-muted-foreground truncate">
                {trip.route.start_location}
              </p>
            </div>

            <div className="flex items-center justify-center">
              <div className="flex items-center w-full">
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                <div className="flex-1 h-px bg-gray-300 mx-2 relative">
                  <ArrowRight className="w-3 h-3 text-gray-400 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white" />
                </div>
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
              </div>
            </div>

            <div className="col-span-2 text-right">
              <p className="text-sm font-semibold text-secondary-foreground">
                {arrival_time}
              </p>
              {trip.route.end_city && (
                <p className="text-xs font-bold text-gray-700 truncate">
                  {trip.route.end_city}
                </p>
              )}
              <p className="text-xs text-gray-500 truncate">
                {trip.route.end_location}
              </p>
            </div>
          </div>

          {/* Bottom Row - Info & Actions */}
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                <span>
                  <LocaleText string="duration" name="Trips.tripItem" />
                </span>
                : {duration}
              </span>
              <span className="flex items-center gap-1">
                <Users className="w-3 h-3" />
                <span>
                  <LocaleText string="seats" name="Trips.tripItem" />
                </span>
                : {trip.available_seats}
              </span>
            </div>

            <div className="flex gap-2">
              <Link
                aria-label="View trip details"
                href={`/trips/${trip.trip_id}`}
                className="hidden sm:block"
              ></Link>
              <Button
                disabled={trip.available_seats < 1}
                aria-label="Book Trip"
                size="sm"
                className={`text-white text-xs h-7 px-3 cursor-pointer ${
                  trip.available_seats < 1
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-green-600 hover:bg-green-700"
                }`}
              >
                <Link aria-label="Book trip" href={`/trips/${trip.trip_id}`}>
                  <LocaleText string="bookTrip" name="Trips.tripItem" />
                </Link>
              </Button>
            </div>
          </div>

          {/* Progress bar for available seats */}
          {trip.available_seats > 0 && (
            <div className="mt-3 pt-3 border-t border-border/50">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs text-muted-foreground font-medium">
                  Seats filling fast
                </span>
                <span className="text-xs font-bold text-primary">
                  {Math.round((trip.available_seats / 40) * 100)}% left
                </span>
              </div>
              <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(trip.available_seats / 40) * 100}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  className={`h-full rounded-full ${
                    trip.available_seats <= 5
                      ? "bg-gradient-to-r from-red-500 to-red-600"
                      : trip.available_seats <= 10
                      ? "bg-gradient-to-r from-yellow-500 to-orange-500"
                      : "bg-gradient-to-r from-green-500 to-emerald-500"
                  }`}
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default TripItem;
