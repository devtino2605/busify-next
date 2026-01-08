"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState, useMemo, Suspense } from "react";
import BookingInteractiveSection from "@/components/custom/booking/BookingInteractiveSection";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Clock, User } from "lucide-react";
import { Label } from "@radix-ui/react-label";
import React from "react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { BASE_URL } from "@/lib/constants/constants";
import { Skeleton } from "@/components/ui/skeleton";

interface TripApiResponse {
  code: number;
  message: string;
  result: {
    departure_time: string;
    arrival_time: string;
    bus: {
      license_plate: string;
      name: string;
      seats: number;
    };
    pricePerSeat: number;

    route: {
      start_location: {
        address: string;
        city: string;
        latitude: number;
        name: string;
        longtitude: number;
      };
      estimated_duration: string;
      end_location: {
        address: string;
        city: string;
        latitude: number;
        name: string;
        longtitude: number;
      };
    };
    id: number;
    operator_name: string;
    operator_id: number;
    routeStop: Array<{
      address: string;
      city: string;
      latitude: number;
      longtitude: number;
      time_offset_from_start: number;
    }>;
  };
}

interface BookingData {
  trip: {
    route: string;
    operator: string;
    departureTime: string;
    arrivalTime: string;
    date: string;
    duration: string;
  };
  selectedSeats: string[];
  passenger: {
    fullName: string;
    phone: string;
    email: string;
  };
  pricing: {
    basePrice: number;
    totalPrice: number;
  };
}

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function BookingConfirmation({ params }: PageProps) {
  const { id: tripId } = React.use(params);
  const searchParams = useSearchParams();

  // Lấy dữ liệu từ query params
  const selectedSeatsFromParams = useMemo(
    () => searchParams.get("seats")?.split(",") || [],
    [searchParams]
  );
  const fullName = searchParams.get("fullName") || "";
  const phone = searchParams.get("phone") || "";
  const email = searchParams.get("email") || "";
  const totalPriceFromParams = Number(searchParams.get("totalPrice")) || 0;

  // State để lưu dữ liệu
  const [bookingData, setBookingData] = useState<BookingData | null>(null);
  const [loading, setLoading] = useState(true);
  const t = useTranslations();

  useEffect(() => {
    // Kiểm tra query params
    if (!selectedSeatsFromParams.length || !fullName || !phone || !email) {
      toast.error(t("Booking.incompleteInfo"));
      setLoading(false);
      return;
    }

    const abortController = new AbortController();

    const fetchTripData = async () => {
      setLoading(true);
      try {
        const response = await fetch(`${BASE_URL}api/trips/${tripId}`, {
          cache: "force-cache", // Better caching for performance
          signal: abortController.signal,
        });

        if (!response.ok) {
          if (response.status === 404) {
            throw new Error(t("Booking.tripNotFound"));
          }
          throw new Error(`${t("Booking.apiError")}: ${response.status}`);
        }
        const data: TripApiResponse = await response.json();

        // Chuyển đổi estimatedDuration từ chuỗi sang số phút
        let totalMinutes = Number(data.result.route.estimated_duration);
        if (isNaN(totalMinutes)) {
          totalMinutes = 0;
        }

        // Chuyển đổi dữ liệu
        const departureDateTime = new Date(data.result.departure_time);
        if (isNaN(departureDateTime.getTime())) {
          throw new Error(t("Booking.invalidDepartureTime"));
        }
        const departureTime = departureDateTime.toLocaleTimeString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit",
        });
        const arrivalDateTime = new Date(data.result.arrival_time);
        if (isNaN(arrivalDateTime.getTime())) {
          throw new Error(t("Booking.invalidArrivalTime"));
        }
        const arrivalTime = arrivalDateTime.toLocaleTimeString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit",
        });
        const durationHours = Math.floor(totalMinutes / 60);
        const durationMinutes = totalMinutes % 60;
        const durationString = `${durationHours} ${t("Common.hours")}${
          durationMinutes > 0
            ? ` ${durationMinutes} ${t("Common.minutes")}`
            : ""
        }`;

        setBookingData({
          trip: {
            route: `${data.result.route.start_location.city} → ${data.result.route.end_location.city}`,
            operator: data.result.operator_name,
            departureTime: departureTime,
            arrivalTime: arrivalTime,
            date: departureDateTime.toLocaleDateString("vi-VN"),
            duration: durationString,
          },
          selectedSeats: selectedSeatsFromParams,
          passenger: {
            fullName: decodeURIComponent(fullName),
            phone: decodeURIComponent(phone),
            email: decodeURIComponent(email),
          },
          pricing: {
            basePrice: data.result.pricePerSeat,
            totalPrice:
              totalPriceFromParams ||
              data.result.pricePerSeat * selectedSeatsFromParams.length,
          },
        });
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return; // Request was cancelled, ignore
        }
        const errMessage = error as Error;
        toast.error(`${errMessage.message ?? t("Common.infoNotFound")}`);
      } finally {
        setLoading(false);
      }
    };

    fetchTripData();

    return () => {
      abortController.abort(); // Cleanup on unmount
    };
  }, [
    tripId,
    selectedSeatsFromParams,
    fullName,
    phone,
    email,
    totalPriceFromParams,
    t,
  ]);

  if (loading) {
    return (
      <div className="min-h-screen bg-accent w-full">
        <div className="bg-background shadow-sm border-b w-full">
          <div className="px-4 py-4">
            <Skeleton className="h-6 w-48" />
          </div>
        </div>
        <div className="px-4 py-8">
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <Skeleton className="h-6 w-32" />
                </CardHeader>
                <CardContent className="space-y-4">
                  <Skeleton className="h-20 w-full" />
                  <Skeleton className="h-16 w-full" />
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <Skeleton className="h-6 w-32" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-10 w-full" />
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <Skeleton className="h-6 w-32" />
                </CardHeader>
                <CardContent className="space-y-3">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </CardContent>
              </Card>
            </div>
            <div className="lg:sticky lg:top-4">
              <Card>
                <CardHeader>
                  <Skeleton className="h-6 w-32" />
                </CardHeader>
                <CardContent className="space-y-4">
                  <Skeleton className="h-32 w-full" />
                  <Skeleton className="h-12 w-full" />
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!bookingData)
    return (
      <div className="flex justify-center text-center py-8">
        {t("Common.infoNotFound")}
      </div>
    );

  return (
    <div className="min-h-screen bg-accent w-full">
      <div className="bg-background shadow-sm border-b w-full">
        <div className="px-3 sm:px-4 py-3 sm:py-4">
          <div className="flex items-center gap-2 sm:gap-4">
            <span className="text-sm sm:text-base text-foreground">
              {t("Booking.confirmation.title")}
            </span>
          </div>
        </div>
      </div>

      <div className="px-3 sm:px-4 py-4 sm:py-8">
        <div className="grid lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
          <div className="lg:col-span-2 space-y-4 sm:space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                  <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-green-600 flex-shrink-0" />
                  {t("Booking.confirmation.tripDetails")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 sm:space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-base sm:text-lg truncate">
                      {bookingData.trip.route}
                    </h3>
                    <p className="text-sm sm:text-base text-gray-600 truncate">
                      {bookingData.trip.operator}
                    </p>
                  </div>
                  <Badge
                    variant="outline"
                    className="text-green-600 border-green-600 text-xs sm:text-sm flex-shrink-0"
                  >
                    {bookingData.trip.duration}
                  </Badge>
                </div>
                <div className="grid sm:grid-cols-2 gap-3 sm:gap-4">
                  <div className="flex items-start gap-2 sm:gap-3">
                    <Clock className="w-4 h-4 text-gray-500 mt-0.5 flex-shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs sm:text-sm text-gray-500">
                        {t("Booking.departure")}
                      </p>
                      <p className="font-medium text-sm sm:text-base truncate">
                        {bookingData.trip.departureTime} -
                        {bookingData.trip.date}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2 sm:gap-3">
                    <Clock className="w-4 h-4 text-gray-500 mt-0.5 flex-shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs sm:text-sm text-gray-500">
                        {t("Booking.arrival")}
                      </p>
                      <p className="font-medium text-sm sm:text-base truncate">
                        {bookingData.trip.arrivalTime} - {bookingData.trip.date}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base sm:text-lg">
                  {t("Booking.seatSelected")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {bookingData.selectedSeats.map((seat) => (
                    <Badge
                      key={seat}
                      variant="secondary"
                      className="bg-green-100 text-green-700 text-xs sm:text-sm"
                    >
                      {t("Booking.seats")} {seat}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                  <User className="w-4 h-4 sm:w-5 sm:h-5 text-green-600 flex-shrink-0" />
                  {t("MyTickets.passengerInfo")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 sm:space-y-3">
                <div>
                  <Label className="text-xs sm:text-sm text-gray-500">
                    {t("Form.fullName")}
                  </Label>
                  <p className="font-medium text-sm sm:text-base break-words">
                    {bookingData.passenger.fullName}
                  </p>
                </div>
                <div>
                  <Label className="text-xs sm:text-sm text-gray-500">
                    {t("Form.phone")}
                  </Label>
                  <p className="font-medium text-sm sm:text-base">
                    {bookingData.passenger.phone}
                  </p>
                </div>
                <div>
                  <Label className="text-xs sm:text-sm text-gray-500">
                    {t("Form.email")}
                  </Label>
                  <p className="font-medium text-sm sm:text-base break-all">
                    {bookingData.passenger.email}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar với sticky position và scroll */}
          <div className="lg:sticky lg:top-4 lg:self-start">
            <div className="max-h-[calc(100vh-4rem)] overflow-y-auto space-y-4 sm:space-y-6 pr-0 lg:pr-2">
              <BookingInteractiveSection
                initialTotalPrice={bookingData.pricing.totalPrice}
                mockData={bookingData}
                tripId={tripId}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
