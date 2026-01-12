"use client";

import { useEffect, useState, useMemo } from "react";
import { useSession } from "next-auth/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Package,
  MapPin,
  Calendar,
  Weight,
  Truck,
  Eye,
  Loader2,
  AlertCircle,
  ArrowRight,
  Clock,
} from "lucide-react";
import Link from "next/link";
import { BASE_URL } from "@/lib/constants/constants";
import { CargoDetailSheet } from "@/components/custom/cargo/cargo_detail_sheet";
import { useTranslations } from "next-intl";

interface CargoBooking {
  cargoBookingId: number;
  cargoCode: string;
  // Trip info
  tripId: number;
  routeName: string;
  busOperatorName?: string;
  departureTime: string;
  // Basic info
  senderName: string;
  senderPhone: string;
  receiverName: string;
  receiverPhone: string;
  // Cargo info
  cargoType: string;
  cargoTypeDisplay: string;
  weight: number;
  // Locations
  pickupLocationName: string;
  dropoffLocationName: string;
  // Status
  status: string;
  statusDisplay: string;
  // Fees
  totalAmount: number;
  // Bus info
  bus?: {
    model: string;
    licensePlate: string;
  };
  // Payment info
  payment?: {
    amount: number;
    method: string;
    timestamp: string;
  };
  // Timestamps
  createdAt: string;
  estimatedPickupTime: string;
  deliveredAt: string | null;
  // Images
  images?: string[];
}

interface PaginationInfo {
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
}

export default function MyCargoPage() {
  const t = useTranslations("About.MyCargo");
  const tStatus = useTranslations("About.MyCargo.status");
  const { data: session } = useSession();
  const [cargoBookings, setCargoBookings] = useState<CargoBooking[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCargo, setSelectedCargo] = useState<CargoBooking | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const fetchCargoBookings = async () => {
    if (!session?.user?.accessToken) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(
        `${BASE_URL}api/cargo/my-bookings?page=${currentPage}&size=10`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.user.accessToken}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(t("loading"));
      }

      const result = await response.json();
      console.log("Cargo bookings:", result);

      if (result.result) {
        setCargoBookings(result.result.content || []);
        setPagination(result.result.pageable || null);
      }
    } catch (err) {
      console.error("Error fetching cargo bookings:", err);
      setError(t("loading"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCargoBookings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user?.accessToken, currentPage]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusBadge = (status: string) => {
    const statusMap: Record<
      string,
      { className: string; text: string; icon?: React.ReactNode }
    > = {
      PENDING: {
        className: "bg-yellow-100 text-yellow-800 border-yellow-300",
        text: tStatus("PENDING"),
        icon: <Clock className="w-3 h-3" />,
      },
      CONFIRMED: {
        className: "bg-blue-100 text-blue-800 border-blue-300",
        text: tStatus("CONFIRMED"),
      },
      PICKED_UP: {
        className: "bg-purple-100 text-purple-800 border-purple-300",
        text: tStatus("PICKED_UP"),
      },
      IN_TRANSIT: {
        className: "bg-indigo-100 text-indigo-800 border-indigo-300",
        text: tStatus("IN_TRANSIT"),
        icon: <Truck className="w-3 h-3" />,
      },
      DELIVERED: {
        className: "bg-green-100 text-green-800 border-green-300",
        text: tStatus("DELIVERED"),
      },
      CANCELLED: {
        className: "bg-red-100 text-red-800 border-red-300",
        text: tStatus("CANCELLED"),
      },
    };

    return (
      statusMap[status.toUpperCase()] || {
        className: "bg-gray-100 text-gray-800 border-gray-300",
        text: status,
      }
    );
  };

  const handleOpenDetail = (cargo: CargoBooking) => {
    setSelectedCargo(cargo);
    setIsSheetOpen(true);
  };

  const handleCloseSheet = () => {
    setIsSheetOpen(false);
    setSelectedCargo(null);
  };

  // Filter cargo by status
  const inTransitCargo = useMemo(() => {
    return cargoBookings.filter(
      (cargo) =>
        cargo.status === "PENDING" ||
        cargo.status === "CONFIRMED" ||
        cargo.status === "PICKED_UP" ||
        cargo.status === "IN_TRANSIT"
    );
  }, [cargoBookings]);

  const deliveredCargo = useMemo(() => {
    return cargoBookings.filter((cargo) => cargo.status === "DELIVERED");
  }, [cargoBookings]);

  const cancelledCargo = useMemo(() => {
    return cargoBookings.filter((cargo) => cargo.status === "CANCELLED");
  }, [cargoBookings]);

  // Render cargo list function
  const renderCargoList = (cargos: CargoBooking[]) => {
    if (cargos.length === 0) {
      return (
        <Card>
          <CardContent className="p-12 text-center">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {t("empty.title")}
            </h3>
            <p className="text-gray-600 mb-6">{t("empty.desc")}</p>
          </CardContent>
        </Card>
      );
    }

    return (
      <div className="space-y-3">
        {cargos.map((booking) => {
          const statusBadge = getStatusBadge(booking.status);

          return (
            <Card
              key={booking.cargoBookingId}
              className="hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => handleOpenDetail(booking)}
            >
              <CardContent className="p-3 sm:p-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
                  {/* Left: Code & Route */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <Package className="w-5 h-5 text-blue-600 flex-shrink-0" />
                      <span className="font-bold text-blue-600">
                        {booking.cargoCode}
                      </span>
                      <Badge
                        className={`${statusBadge.className} border flex items-center gap-1 text-xs`}
                      >
                        {statusBadge.icon}
                        {statusBadge.text}
                      </Badge>
                    </div>
                    {booking.busOperatorName && (
                      <p className="text-xs text-blue-600 font-medium mb-1 ml-7">
                        {booking.busOperatorName}
                      </p>
                    )}
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <MapPin className="w-4 h-4 text-blue-600 flex-shrink-0" />
                      <span className="truncate">
                        {booking.pickupLocationName}
                      </span>
                      <ArrowRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      <MapPin className="w-4 h-4 text-green-600 flex-shrink-0" />
                      <span className="truncate">
                        {booking.dropoffLocationName}
                      </span>
                    </div>
                  </div>

                  {/* Center: Cargo Info */}
                  <div className="hidden md:flex items-center gap-4 text-sm">
                    <div className="text-center">
                      <p className="text-xs text-gray-500">
                        {t("labels.type")}
                      </p>
                      <p className="font-semibold">
                        {booking.cargoTypeDisplay}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-gray-500">
                        {t("labels.weight")}
                      </p>
                      <p className="font-semibold">{booking.weight} kg</p>
                    </div>
                  </div>

                  {/* Right: Amount & Action */}
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-xs text-gray-500">
                        {t("labels.totalAmount")}
                      </p>
                      <p className="font-bold text-green-600">
                        {formatCurrency(booking.totalAmount)}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenDetail(booking);
                      }}
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    );
  };

  if (!session) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="border-yellow-200 bg-yellow-50">
          <CardContent className="p-6 text-center">
            <AlertCircle className="w-12 h-12 text-yellow-600 mx-auto mb-4" />
            <p className="text-yellow-800 mb-4">{t("loginRequired")}</p>
            <Link href="/login">
              <Button className="bg-yellow-600 hover:bg-yellow-700">
                {t("login")}
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">{t("loading")}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-6 text-center">
            <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
            <p className="text-red-800">{error}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="px-3 sm:px-4 md:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Package className="w-7 h-7 text-blue-600" />
            {t("title")}
          </h1>
          <p className="text-gray-600 mt-1">{t("subtitle")}</p>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{t("stats.total")}</p>
                <p className="text-2xl font-bold">{cargoBookings.length}</p>
              </div>
              <Package className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{t("stats.inTransit")}</p>
                <p className="text-2xl font-bold text-indigo-600">
                  {
                    cargoBookings.filter(
                      (b) =>
                        b.status === "IN_TRANSIT" || b.status === "PICKED_UP"
                    ).length
                  }
                </p>
              </div>
              <Truck className="w-8 h-8 text-indigo-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{t("stats.delivered")}</p>
                <p className="text-2xl font-bold text-green-600">
                  {cargoBookings.filter((b) => b.status === "DELIVERED").length}
                </p>
              </div>
              <Package className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{t("stats.pending")}</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {
                    cargoBookings.filter(
                      (b) => b.status === "PENDING" || b.status === "CONFIRMED"
                    ).length
                  }
                </p>
              </div>
              <Clock className="w-8 h-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs for Cargo List */}
      <Tabs defaultValue="in-transit" className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-4 sm:mb-6 h-auto">
          <TabsTrigger
            value="in-transit"
            className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 sm:py-3"
          >
            <Truck className="w-4 h-4 sm:w-5 sm:h-5" />
            <div className="text-center sm:text-left">
              <div className="text-xs sm:text-sm font-medium">
                {t("tabs.inTransit")}
              </div>
              <div className="text-xs text-muted-foreground">
                {inTransitCargo.length}
              </div>
            </div>
          </TabsTrigger>
          <TabsTrigger
            value="delivered"
            className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 sm:py-3"
          >
            <Package className="w-4 h-4 sm:w-5 sm:h-5" />
            <div className="text-center sm:text-left">
              <div className="text-xs sm:text-sm font-medium">
                {t("tabs.delivered")}
              </div>
              <div className="text-xs text-muted-foreground">
                {deliveredCargo.length}
              </div>
            </div>
          </TabsTrigger>
          <TabsTrigger
            value="cancelled"
            className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 sm:py-3"
          >
            <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5" />
            <div className="text-center sm:text-left">
              <div className="text-xs sm:text-sm font-medium">
                {t("tabs.cancelled")}
              </div>
              <div className="text-xs text-muted-foreground">
                {cancelledCargo.length}
              </div>
            </div>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="in-transit" className="mt-0">
          {renderCargoList(inTransitCargo)}
        </TabsContent>

        <TabsContent value="delivered" className="mt-0">
          {renderCargoList(deliveredCargo)}
        </TabsContent>

        <TabsContent value="cancelled" className="mt-0">
          {renderCargoList(cancelledCargo)}
        </TabsContent>
      </Tabs>

      {/* Cargo Detail Sheet */}
      <CargoDetailSheet
        cargo={selectedCargo}
        isOpen={isSheetOpen}
        onClose={handleCloseSheet}
        onCargoCancelled={fetchCargoBookings}
      />

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <Button
            variant="outline"
            onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
            disabled={currentPage === 0}
          >
            {t("pagination.prev")}
          </Button>
          <div className="flex items-center gap-2">
            {Array.from({ length: pagination.totalPages }, (_, i) => (
              <Button
                key={i}
                variant={currentPage === i ? "default" : "outline"}
                onClick={() => setCurrentPage(i)}
                className={
                  currentPage === i ? "bg-blue-600 hover:bg-blue-700" : ""
                }
              >
                {i + 1}
              </Button>
            ))}
          </div>
          <Button
            variant="outline"
            onClick={() =>
              setCurrentPage((p) => Math.min(pagination.totalPages - 1, p + 1))
            }
            disabled={currentPage === pagination.totalPages - 1}
          >
            {t("pagination.next")}
          </Button>
        </div>
      )}

      {/* Pagination Info */}
      {pagination && (
        <p className="text-center text-sm text-gray-600 mt-4">
          {t("pagination.showing", {
            start: currentPage * pagination.pageSize + 1,
            end: Math.min(
              (currentPage + 1) * pagination.pageSize,
              pagination.totalElements
            ),
            total: pagination.totalElements,
          })}
        </p>
      )}
    </div>
  );
}
