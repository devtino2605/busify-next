"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { z } from "zod";
import { getUserProfile } from "@/lib/data/users";
import { getTripDetail, TripDetail } from "@/lib/data/trip";
import { Location } from "@/lib/data/location";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  getRemainingCapacity,
  calculateFee,
  createCargoBooking,
  createCargoPayment,
  CargoBookingResponse,
} from "@/lib/data/cargo";
import {
  Package,
  User,
  MapPin,
  Calculator,
  CheckCircle,
  ImageIcon,
  Loader2,
} from "lucide-react";
import { useTranslations } from "next-intl";
import ImageUpload from "./image-upload";
import { BASE_URL } from "@/lib/constants/constants";

// Zod schema for cargo fee calculation (match backend validation)
const cargoFeeCalculationSchema = z.object({
  tripId: z.number().positive("Trip ID phải là số dương"),
  pickupLocationId: z.number().positive("Điểm lấy hàng không hợp lệ"),
  dropoffLocationId: z.number().positive("Điểm giao hàng không hợp lệ"),
  weight: z
    .number()
    .min(0.1, "Cân nặng tối thiểu 0.1 kg")
    .max(50.0, "Cân nặng tối đa 50 kg"),
  declaredValue: z.number().min(0, "Giá trị khai báo phải >= 0").optional(),
});

// Zod schema for cargo booking creation (match backend validation)
const cargoBookingSchema = z.object({
  // Trip ID
  tripId: z.number().positive("Trip ID phải là số dương"),

  // Sender information (optional)
  senderName: z
    .string()
    .max(100, "Tên người gửi không được vượt quá 100 ký tự")
    .optional(),
  senderPhone: z
    .string()
    .regex(/^(\+84|0)[0-9]{9}$/, "Số điện thoại không hợp lệ")
    .optional(),
  senderEmail: z
    .string()
    .email("Email người gửi không hợp lệ")
    .optional()
    .or(z.literal("")),
  senderAddress: z.string().optional(),

  // Receiver information (required)
  receiverName: z
    .string()
    .min(1, "Tên người nhận không được để trống")
    .max(100, "Tên người nhận không được vượt quá 100 ký tự"),
  receiverPhone: z
    .string()
    .min(1, "Số điện thoại người nhận không được để trống")
    .regex(/^(\+84|0)[0-9]{9}$/, "Số điện thoại người nhận không hợp lệ"),
  receiverEmail: z
    .string()
    .email("Email người nhận không hợp lệ")
    .optional()
    .or(z.literal("")),
  receiverAddress: z.string().optional(),

  // Cargo information
  cargoType: z.enum(
    ["DOCUMENT", "PACKAGE", "FRAGILE", "ELECTRONICS", "OTHER"],
    {
      message: "Loại hàng không hợp lệ",
    }
  ),
  description: z
    .string()
    .max(500, "Mô tả không được vượt quá 500 ký tự")
    .optional(),
  weight: z
    .number()
    .min(0.1, "Cân nặng tối thiểu 0.1 kg")
    .max(50.0, "Cân nặng tối đa 50 kg"),
  dimensions: z
    .string()
    .regex(
      /^\d+x\d+x\d+$/,
      "Kích thước phải theo định dạng DxRxC (ví dụ: 30x20x10)"
    )
    .optional()
    .or(z.literal("")),
  declaredValue: z.number().min(0, "Giá trị khai báo phải >= 0").optional(),

  // Pickup/Dropoff locations
  pickupLocationId: z.number().positive("Điểm lấy hàng không hợp lệ"),
  dropoffLocationId: z.number().positive("Điểm giao hàng không hợp lệ"),
  pickupNotes: z
    .string()
    .max(500, "Ghi chú đón hàng không được vượt quá 500 ký tự")
    .optional(),
  dropoffNotes: z
    .string()
    .max(500, "Ghi chú giao hàng không được vượt quá 500 ký tự")
    .optional(),

  // Special instructions
  specialInstructions: z
    .string()
    .max(1000, "Hướng dẫn đặc biệt không được vượt quá 1000 ký tự")
    .optional(),

  // Insurance
  needsInsurance: z.boolean().optional(),
});

interface CargoPrefillData {
  from: string;
  to: string;
  pickupDate?: string;
  tripId?: string;
}

interface CargoBookingFormFullProps {
  prefill: CargoPrefillData;
}

export default function CargoBookingFormFull({
  prefill,
}: CargoBookingFormFullProps) {
  const t = useTranslations("Cargo");
  const router = useRouter();
  const { data: session } = useSession();
  const [bookingCreated, setBookingCreated] = useState(false);
  const [bookingResult, setBookingResult] =
    useState<CargoBookingResponse | null>(null);
  const [creatingBooking, setCreatingBooking] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentLink, setPaymentLink] = useState<string | null>(null);
  const [loadingTrip, setLoadingTrip] = useState(false);
  const [tripDetail, setTripDetail] = useState<TripDetail | null>(null);
  const [availableLocations, setAvailableLocations] = useState<Location[]>([]);
  const [remainingCapacity, setRemainingCapacity] = useState<number | null>(
    null
  );
  const [loadingCapacity, setLoadingCapacity] = useState(false);

  // Form state
  const [selectedPickupLocation, setSelectedPickupLocation] = useState<
    string | null
  >(null);
  const [selectedDropoffLocation, setSelectedDropoffLocation] = useState<
    string | null
  >(null);

  const [senderName, setSenderName] = useState("");
  const [senderPhone, setSenderPhone] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [senderAddress, setSenderAddress] = useState("");

  const [receiverName, setReceiverName] = useState("");
  const [receiverPhone, setReceiverPhone] = useState("");
  const [receiverEmail, setReceiverEmail] = useState("");
  const [receiverAddress, setReceiverAddress] = useState("");

  const [cargoType, setCargoType] = useState("PACKAGE");
  const [weight, setWeight] = useState(5);
  const [dimensions, setDimensions] = useState("");
  const [description, setDescription] = useState("");
  const [declaredValue, setDeclaredValue] = useState("");
  const [pickupNotes, setPickupNotes] = useState("");
  const [dropoffNotes, setDropoffNotes] = useState("");
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [needsInsurance, setNeedsInsurance] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<string | null>(null);
  const [cargoImages, setCargoImages] = useState<File[]>([]);

  const [calculatedPrice, setCalculatedPrice] = useState<number | null>(null);
  const [feeResult, setFeeResult] = useState<any | null>(null);
  const [feeLoading, setFeeLoading] = useState(false);
  const [feeValidationErrors, setFeeValidationErrors] = useState<
    Record<string, string>
  >({});
  const [bookingValidationErrors, setBookingValidationErrors] = useState<
    Record<string, string>
  >({});
  const [formError, setFormError] = useState<string>("");

  // Fetch trip detail when tripId is provided
  useEffect(() => {
    const fetchTripDetail = async () => {
      if (prefill.tripId) {
        setLoadingTrip(true);
        try {
          const tripId = parseInt(prefill.tripId);
          const detail = await getTripDetail(tripId);
          setTripDetail(detail);

          console.log("🚀 Trip Detail:", detail);
          console.log("📍 Start Location:", detail.route.start_location);
          console.log("🛑 Route Stops:", detail.route_stops);
          console.log("🏁 End Location:", detail.route.end_location);

          // Build available locations list
          const locations: Location[] = [
            detail.route.start_location,
            ...(detail.route_stops || []),
            detail.route.end_location,
          ];

          console.log("📋 All Available Locations:", locations);
          setAvailableLocations(locations);

          // Set default pickup and dropoff
          setSelectedPickupLocation(detail.route.start_location.id.toString());
          setSelectedDropoffLocation(detail.route.end_location.id.toString());
        } catch (error) {
          console.error("Error fetching trip detail:", error);
        } finally {
          setLoadingTrip(false);
        }
      }
    };

    fetchTripDetail();
  }, [prefill.tripId]);

  // Fetch remaining capacity when tripDetail is loaded
  useEffect(() => {
    const fetchCapacity = async () => {
      if (tripDetail) {
        setLoadingCapacity(true);
        try {
          const capacity = await getRemainingCapacity(tripDetail.trip_id);
          setRemainingCapacity(capacity);
          console.log("📦 Remaining Capacity:", capacity, "kg");
        } catch (error) {
          console.error("Error fetching remaining capacity:", error);
        } finally {
          setLoadingCapacity(false);
        }
      }
    };

    fetchCapacity();
  }, [tripDetail]);

  // Auto-fill sender info from user profile when logged in
  useEffect(() => {
    const fetchUserProfile = async () => {
      if (session?.user?.accessToken) {
        try {
          const profile = await getUserProfile({
            accessToken: session.user.accessToken,
            callback: (errorMessage) => {
              console.error("Failed to fetch user profile:", errorMessage);
            },
            localeMessage: t("Booking.errors.fetchProfile"),
          });

          if (profile) {
            setSenderName(profile.fullName || "");
            setSenderPhone(profile.phoneNumber || "");
            setSenderEmail(profile.email || "");
            setSenderAddress(profile.address || "");
          }
        } catch (error) {
          console.error("Error fetching user profile:", error);
        }
      }
    };

    fetchUserProfile();
  }, [session]);

  // Format location display: "01 Tô Hiến Thành, P.3 - Đà Lạt"
  const formatLocationDisplay = (location: Location) => {
    const displayName =
      location.address || location.name || t("Booking.errors.unknownAddress");
    const city = location.city || t("Booking.errors.unknownCity");
    return `${displayName} - ${city}`;
  };

  const handleCalculatePrice = async () => {
    // Clear previous errors
    setFeeValidationErrors({});
    setFormError("");

    // If we have tripDetail and selected pickup/dropoff, call backend fee API
    if (
      !tripDetail ||
      !selectedPickupLocation ||
      !selectedDropoffLocation ||
      !weight
    ) {
      setFormError(t("Booking.errors.selectPickupDropoff"));
      return;
    }

    // Prepare payload
    const payload = {
      tripId: tripDetail.trip_id,
      pickupLocationId: parseInt(selectedPickupLocation),
      dropoffLocationId: parseInt(selectedDropoffLocation),
      weight,
      declaredValue: declaredValue ? parseFloat(declaredValue) : undefined,
    };

    // Validate with Zod
    const validation = cargoFeeCalculationSchema.safeParse(payload);

    if (!validation.success) {
      const errors: Record<string, string> = {};
      validation.error.issues.forEach((issue) => {
        const path = issue.path[0]?.toString();
        if (path) {
          errors[path] = issue.message;
        }
      });
      setFeeValidationErrors(errors);

      // Show first error
      const firstError = validation.error.issues[0]?.message;
      setFormError(firstError || t("Booking.errors.invalidData"));
      return;
    }

    try {
      setFeeLoading(true);
      const result = await calculateFee(validation.data);
      if (result) {
        setFeeResult(result);
        setCalculatedPrice(result.totalAmount);
      } else {
        setFormError(t("Booking.errors.calculateFailed"));
      }
    } catch (error) {
      console.error("Error during fee calculation:", error);
      setFormError(t("Booking.errors.calculateError"));
    } finally {
      setFeeLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Clear previous validation errors
    setBookingValidationErrors({});
    setFormError("");

    // Validate required fields first
    if (!prefill.tripId) {
      setFormError(t("Booking.errors.tripNotFound"));
      return;
    }

    if (!selectedPickupLocation || !selectedDropoffLocation) {
      setFormError(t("Booking.errors.selectLocations"));
      return;
    }

    if (!paymentMethod) {
      setFormError(t("Booking.errors.selectPaymentMethod"));
      return;
    }

    // Check if weight exceeds remaining capacity
    if (remainingCapacity !== null && weight > remainingCapacity) {
      setFormError(
        t("Booking.errors.weightExceedsCapacity", {
          weight: weight,
          capacity: remainingCapacity.toFixed(1),
        })
      );
      return;
    }

    // Prepare booking data
    const bookingData = {
      tripId: parseInt(prefill.tripId),
      pickupLocationId: parseInt(selectedPickupLocation),
      dropoffLocationId: parseInt(selectedDropoffLocation),
      senderName: senderName || undefined,
      senderPhone: senderPhone || undefined,
      senderEmail: senderEmail || undefined,
      senderAddress: senderAddress || undefined,
      receiverName,
      receiverPhone,
      receiverEmail: receiverEmail || undefined,
      receiverAddress: receiverAddress || undefined,
      cargoType: cargoType as
        | "DOCUMENT"
        | "PACKAGE"
        | "FRAGILE"
        | "ELECTRONICS"
        | "OTHER",
      description: description || undefined,
      weight,
      dimensions: dimensions || undefined,
      declaredValue: declaredValue ? parseFloat(declaredValue) : undefined,
      pickupNotes: pickupNotes || undefined,
      dropoffNotes: dropoffNotes || undefined,
      specialInstructions: specialInstructions || undefined,
      needsInsurance,
    };

    // Validate with Zod
    const validation = cargoBookingSchema.safeParse(bookingData);

    if (!validation.success) {
      const errors: Record<string, string> = {};
      validation.error.issues.forEach((issue) => {
        const path = issue.path[0]?.toString();
        if (path) {
          errors[path] = issue.message;
        }
      });
      setBookingValidationErrors(errors);

      // Show first error
      const firstError = validation.error.issues[0]?.message;
      setFormError(firstError || t("Booking.errors.invalidData"));
      return;
    }

    // Call API to create cargo booking
    setCreatingBooking(true); // Show loading state

    try {
      const result = await createCargoBooking({
        ...validation.data,
        images: cargoImages.length > 0 ? cargoImages : undefined,
      });

      if (!result) {
        setFormError(t("Booking.errors.createFailed"));
        setCreatingBooking(false);
        return;
      }

      console.log("✅ Cargo booking created successfully:", result);

      // Store booking result and show success UI
      setBookingResult(result);
      setBookingCreated(true);
    } catch (error) {
      console.error("❌ Error creating cargo booking:", error);
      setFormError(t("Booking.errors.createError"));
      setCreatingBooking(false);
    } finally {
      setCreatingBooking(false);
    }
  };

  // Handle payment
  const handlePayment = async () => {
    if (!bookingResult || !session?.user?.accessToken) {
      setFormError(t("Booking.errors.loginRequired"));
      return;
    }

    if (!paymentMethod) {
      setFormError(t("Booking.errors.selectPaymentMethod"));
      return;
    }

    setPaymentLoading(true);

    try {
      const result = await createCargoPayment(bookingResult.cargoCode, {
        cargoBookingId: bookingResult.cargoBookingId,
        paymentMethod: paymentMethod.toUpperCase() as
          | "VNPAY"
          | "PAYPAL"
          | "CREDIT_CARD"
          | "CASH"
          | "SIMULATION",
      });

      console.log("🚀 Payment Creation Result:", result);

      if (!result) {
        setFormError(t("Booking.errors.paymentFailed"));
        return;
      }

      console.log("✅ Payment created successfully:", result);

      if (result.paymentUrl) {
        // Real payment: Set payment link for user to click
        setPaymentLink(result.paymentUrl);
      } else if (result.status === "completed") {
        // SIMULATION: Payment completed immediately, redirect to success page
        router.push(`/bookingresult/${result.paymentId}`);
      } else {
        // CASH or other methods: No URL, show as completed
        console.log("✅ Payment recorded (CASH or other method)");
      }
    } catch (error) {
      console.error("❌ Error creating payment:", error);
      setFormError(t("Booking.errors.paymentError"));
    } finally {
      setPaymentLoading(false);
    }
  };

  if (bookingCreated && bookingResult) {
    return (
      <Card className="border-2 border-green-200">
        <CardContent className="pt-8 pb-8 sm:pt-12 sm:pb-12 px-3 sm:px-6">
          <div className="text-center">
            <CheckCircle className="w-12 h-12 sm:w-16 sm:h-16 text-green-600 mx-auto mb-3 sm:mb-4" />
            <h2 className="text-xl sm:text-2xl font-bold mb-2">
              {t("Booking.success.created")}
            </h2>
          </div>

          <div className="mt-4 sm:mt-6 p-3 sm:p-4 bg-green-50 rounded-lg max-w-md mx-auto">
            <div className="space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between gap-2">
                <span className="font-semibold">
                  {t("Booking.success.orderCode")}:
                </span>
                <span className="text-green-700 font-bold truncate">
                  {bookingResult.cargoCode}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="font-semibold">
                  {t("Booking.success.receiver")}:
                </span>
                <span className="truncate">{bookingResult.receiverName}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold">
                  {t("Booking.success.weight")}:
                </span>
                <span>{bookingResult.weight} kg</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold">
                  {t("Booking.success.shippingFee")}:
                </span>
                <span>
                  {bookingResult.cargoFee.toLocaleString("vi-VN")} VNĐ
                </span>
              </div>
              {bookingResult.insuranceFee > 0 && (
                <div className="flex justify-between">
                  <span className="font-semibold">
                    {t("Booking.success.insuranceFee")}:
                  </span>
                  <span>
                    {bookingResult.insuranceFee.toLocaleString("vi-VN")} VNĐ
                  </span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-green-200">
                <span className="font-bold">{t("Booking.success.total")}:</span>
                <span className="text-green-700 font-bold text-base sm:text-lg">
                  {bookingResult.totalAmount.toLocaleString("vi-VN")} VNĐ
                </span>
              </div>
              {bookingResult.uploadedImages &&
                bookingResult.uploadedImages.length > 0 && (
                  <div className="pt-2 border-t border-green-200">
                    <span className="font-semibold">
                      {t("Booking.success.images")}:
                    </span>
                    <span className="ml-2">
                      {bookingResult.uploadedImages.length}{" "}
                      {t("Booking.success.imagesCount")}
                    </span>
                  </div>
                )}
            </div>
          </div>

          <div className="mt-4 sm:mt-6 text-center">
            <p className="text-sm text-muted-foreground mb-3 sm:mb-4">
              {t("Booking.success.paymentPrompt")}
            </p>

            {!paymentLink ? (
              <Button
                onClick={handlePayment}
                disabled={paymentLoading}
                className="w-full max-w-md bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white py-4 sm:py-6 text-base sm:text-lg font-bold shadow-xl"
              >
                {paymentLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin mr-2" />
                    {t("Booking.payment.creatingLink")}
                  </>
                ) : (
                  <>
                    🚀 {t("Booking.success.payButton")}{" "}
                    {bookingResult.totalAmount.toLocaleString("vi-VN")} VNĐ
                  </>
                )}
              </Button>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-gray-600">
                  {t("Booking.success.paymentLinkReady")}
                </p>
                <a
                  href={paymentLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block w-full max-w-md text-center bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-md font-semibold text-lg"
                >
                  {t("Booking.success.payNow")}
                </a>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
      {/* Route & Date */}
      <Card>
        <CardHeader className="pb-3 sm:pb-6">
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <MapPin className="w-4 h-4 sm:w-5 sm:h-5" />
            {t("Booking.routeInfo")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 sm:space-y-4">
          {loadingTrip ? (
            <div className="flex items-center justify-center py-6 sm:py-8">
              <Loader2 className="w-5 h-5 sm:w-6 sm:h-6 animate-spin text-blue-600" />
              <span className="ml-2 text-sm text-muted-foreground">
                {t("Booking.loadingTrip")}
              </span>
            </div>
          ) : tripDetail && availableLocations.length > 0 ? (
            // Show trip-based location selection
            <>
              <div className="space-y-3 sm:space-y-0 sm:grid sm:grid-cols-2 sm:gap-4">
                <div className="space-y-2">
                  <Label htmlFor="pickup-location">
                    {t("Booking.pickupPoint")} *
                  </Label>
                  <Select
                    value={selectedPickupLocation || ""}
                    onValueChange={(value) => {
                      setSelectedPickupLocation(value);
                      setFormError("");
                    }}
                  >
                    <SelectTrigger id="pickup-location" className="w-full">
                      <SelectValue
                        placeholder={t("Booking.selectPickup")}
                        className="truncate"
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {availableLocations.map((location) => (
                        <SelectItem
                          key={location.id}
                          value={location.id.toString()}
                        >
                          {formatLocationDisplay(location)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dropoff-location">
                    {t("Booking.dropoffPoint")} *
                  </Label>
                  <Select
                    value={selectedDropoffLocation || ""}
                    onValueChange={(value) => {
                      setSelectedDropoffLocation(value);
                      setFormError("");
                    }}
                  >
                    <SelectTrigger id="dropoff-location" className="w-full">
                      <SelectValue
                        placeholder={t("Booking.selectDropoff")}
                        className="truncate"
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {availableLocations.map((location) => (
                        <SelectItem
                          key={location.id}
                          value={location.id.toString()}
                        >
                          {formatLocationDisplay(location)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </>
          ) : (
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-muted-foreground">
                ⚠️ {t("Booking.hints.selectTripWarning")}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Sender Info */}
      <Card>
        <CardHeader className="pb-3 sm:pb-6">
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <User className="w-4 h-4 sm:w-5 sm:h-5" />
            {t("Booking.senderInfo")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 sm:space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div className="space-y-2">
              <Label htmlFor="sender-name">{t("Booking.name")} *</Label>
              <Input
                id="sender-name"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder={t("Booking.placeholders.senderName")}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sender-phone">{t("Booking.phone")} *</Label>
              <Input
                id="sender-phone"
                value={senderPhone}
                onChange={(e) => {
                  setSenderPhone(e.target.value);
                  if (bookingValidationErrors.senderPhone) {
                    setBookingValidationErrors((prev) => {
                      const { senderPhone, ...rest } = prev;
                      return rest;
                    });
                  }
                }}
                placeholder="0901234567"
                className={
                  bookingValidationErrors.senderPhone ? "border-red-500" : ""
                }
              />
              {bookingValidationErrors.senderPhone && (
                <p className="text-xs text-red-600">
                  {bookingValidationErrors.senderPhone}
                </p>
              )}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div className="space-y-2">
              <Label htmlFor="sender-email">{t("Booking.emailOptional")}</Label>
              <Input
                id="sender-email"
                type="email"
                value={senderEmail}
                onChange={(e) => {
                  setSenderEmail(e.target.value);
                  if (bookingValidationErrors.senderEmail) {
                    setBookingValidationErrors((prev) => {
                      const { senderEmail, ...rest } = prev;
                      return rest;
                    });
                  }
                }}
                placeholder="example@mail.com"
                className={
                  bookingValidationErrors.senderEmail ? "border-red-500" : ""
                }
              />
              {bookingValidationErrors.senderEmail && (
                <p className="text-xs text-red-600">
                  {bookingValidationErrors.senderEmail}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="sender-address">&nbsp;</Label>
              {/* placeholder to keep grid alignment */}
              <div />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="sender-address">{t("Booking.address")} *</Label>
            <Textarea
              id="sender-address"
              value={senderAddress}
              onChange={(e) => setSenderAddress(e.target.value)}
              placeholder={t("Booking.placeholders.senderAddress")}
            />
          </div>
        </CardContent>
      </Card>

      {/* Receiver Info */}
      <Card>
        <CardHeader className="pb-3 sm:pb-6">
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <User className="w-4 h-4 sm:w-5 sm:h-5" />
            {t("Booking.receiverInfo")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 sm:space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div className="space-y-2">
              <Label htmlFor="receiver-name">{t("Booking.name")} *</Label>
              <Input
                id="receiver-name"
                value={receiverName}
                onChange={(e) => {
                  setReceiverName(e.target.value);
                  if (bookingValidationErrors.receiverName) {
                    setBookingValidationErrors((prev) => {
                      const { receiverName, ...rest } = prev;
                      return rest;
                    });
                  }
                }}
                placeholder={t("Booking.placeholders.receiverName")}
                className={
                  bookingValidationErrors.receiverName ? "border-red-500" : ""
                }
              />
              {bookingValidationErrors.receiverName && (
                <p className="text-xs text-red-600">
                  {bookingValidationErrors.receiverName}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="receiver-phone">{t("Booking.phone")} *</Label>
              <Input
                id="receiver-phone"
                value={receiverPhone}
                onChange={(e) => {
                  setReceiverPhone(e.target.value);
                  if (bookingValidationErrors.receiverPhone) {
                    setBookingValidationErrors((prev) => {
                      const { receiverPhone, ...rest } = prev;
                      return rest;
                    });
                  }
                }}
                placeholder="0912345678"
                className={
                  bookingValidationErrors.receiverPhone ? "border-red-500" : ""
                }
              />
              {bookingValidationErrors.receiverPhone && (
                <p className="text-xs text-red-600">
                  {bookingValidationErrors.receiverPhone}
                </p>
              )}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div className="space-y-2">
              <Label htmlFor="receiver-email">
                {t("Booking.emailOptional")}
              </Label>
              <Input
                id="receiver-email"
                type="email"
                value={receiverEmail}
                onChange={(e) => {
                  setReceiverEmail(e.target.value);
                  if (bookingValidationErrors.receiverEmail) {
                    setBookingValidationErrors((prev) => {
                      const { receiverEmail, ...rest } = prev;
                      return rest;
                    });
                  }
                }}
                placeholder="receiver@mail.com"
                className={
                  bookingValidationErrors.receiverEmail ? "border-red-500" : ""
                }
              />
              {bookingValidationErrors.receiverEmail && (
                <p className="text-xs text-red-600">
                  {bookingValidationErrors.receiverEmail}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="receiver-address">&nbsp;</Label>
              <div />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="receiver-address">{t("Booking.address")} *</Label>
            <Textarea
              id="receiver-address"
              value={receiverAddress}
              onChange={(e) => setReceiverAddress(e.target.value)}
              placeholder={t("Booking.placeholders.receiverAddress")}
            />
          </div>
        </CardContent>
      </Card>

      {/* Package Info */}
      <Card>
        <CardHeader className="pb-3 sm:pb-6">
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <Package className="w-4 h-4 sm:w-5 sm:h-5" />
            {t("Booking.packageInfo")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 sm:space-y-4">
          {/* Remaining Capacity Alert */}
          {tripDetail && remainingCapacity !== null && (
            <div
              className={`p-4 rounded-lg border ${
                remainingCapacity > 100
                  ? "bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-800"
                  : remainingCapacity > 50
                  ? "bg-yellow-50 border-yellow-200 dark:bg-yellow-950 dark:border-yellow-800"
                  : "bg-red-50 border-red-200 dark:bg-red-950 dark:border-red-800"
              }`}
            >
              <div className="flex items-center gap-2">
                <Package className="w-5 h-5" />
                <div>
                  <p className="font-semibold">
                    {t("Booking.remainingCapacityLabel")}
                  </p>
                  <p className="text-2xl font-bold mt-1">
                    {remainingCapacity.toFixed(1)} kg
                  </p>
                  {remainingCapacity < 50 && (
                    <p className="text-sm mt-1 text-muted-foreground">
                      ⚠️ {t("Booking.hints.capacityWarning")}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {loadingCapacity && (
            <div className="flex items-center gap-2 p-4 bg-muted rounded-lg">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="text-sm text-muted-foreground">
                {t("Booking.checkingCapacity")}
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div className="space-y-2">
              <Label htmlFor="weight">{t("Booking.weight")} *</Label>
              <Input
                id="weight"
                type="number"
                min="0.1"
                max={
                  remainingCapacity !== null
                    ? Math.min(50, remainingCapacity)
                    : 50
                }
                step="0.1"
                value={weight}
                onChange={(e) => {
                  setWeight(parseFloat(e.target.value));
                  // Clear weight error when user changes value
                  if (feeValidationErrors.weight) {
                    setFeeValidationErrors((prev) => {
                      const { weight, ...rest } = prev;
                      return rest;
                    });
                  }
                }}
                className={feeValidationErrors.weight ? "border-red-500" : ""}
              />
              {feeValidationErrors.weight && (
                <p className="text-xs text-red-600">
                  {feeValidationErrors.weight}
                </p>
              )}
              {remainingCapacity !== null && weight > remainingCapacity && (
                <p className="text-xs text-red-600">
                  ⚠️{" "}
                  {t("Booking.validation.weightExceedsCapacity", {
                    capacity: remainingCapacity.toFixed(1),
                  })}
                </p>
              )}
              {!feeValidationErrors.weight && (
                <p className="text-xs text-gray-500">
                  {t("Booking.hints.weightLimit")}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="cargo-type">{t("Booking.cargoType")} *</Label>
              <Select value={cargoType} onValueChange={setCargoType}>
                <SelectTrigger id="cargo-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="DOCUMENT">
                    📄 {t("Booking.cargoTypes.document")}
                  </SelectItem>
                  <SelectItem value="PACKAGE">
                    📦 {t("Booking.cargoTypes.package")}
                  </SelectItem>
                  <SelectItem value="FRAGILE">
                    ⚠️ {t("Booking.cargoTypes.fragile")}
                  </SelectItem>
                  <SelectItem value="ELECTRONICS">
                    💻 {t("Booking.cargoTypes.electronics")}
                  </SelectItem>
                  <SelectItem value="OTHER">
                    ❓ {t("Booking.cargoTypes.other")}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div className="space-y-2">
              <Label htmlFor="dimensions">{t("Booking.dimensions")}</Label>
              <Input
                id="dimensions"
                placeholder={t("Booking.hints.dimensionsFormat")}
                value={dimensions}
                onChange={(e) => {
                  setDimensions(e.target.value);
                  if (bookingValidationErrors.dimensions) {
                    setBookingValidationErrors((prev) => {
                      const { dimensions, ...rest } = prev;
                      return rest;
                    });
                  }
                }}
                className={
                  bookingValidationErrors.dimensions ? "border-red-500" : ""
                }
              />
              {bookingValidationErrors.dimensions && (
                <p className="text-xs text-red-600">
                  {bookingValidationErrors.dimensions}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="declared-value">
                {t("Booking.declaredValue")}
              </Label>
              <Input
                id="declared-value"
                type="number"
                min="0"
                value={declaredValue}
                onChange={(e) => {
                  setDeclaredValue(e.target.value);
                  // Clear declaredValue error when user changes value
                  if (feeValidationErrors.declaredValue) {
                    setFeeValidationErrors((prev) => {
                      const { declaredValue, ...rest } = prev;
                      return rest;
                    });
                  }
                }}
                placeholder={t("Booking.placeholders.declaredValue")}
                className={
                  feeValidationErrors.declaredValue ? "border-red-500" : ""
                }
              />
              {feeValidationErrors.declaredValue && (
                <p className="text-xs text-red-600">
                  {feeValidationErrors.declaredValue}
                </p>
              )}
              <p className="text-xs text-muted-foreground">
                {t("Booking.hints.insuranceFee")}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">{t("Booking.description")} *</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (bookingValidationErrors.description) {
                  setBookingValidationErrors((prev) => {
                    const { description, ...rest } = prev;
                    return rest;
                  });
                }
              }}
              placeholder={t("Booking.placeholders.description")}
              className={
                bookingValidationErrors.description ? "border-red-500" : ""
              }
            />
            {bookingValidationErrors.description && (
              <p className="text-xs text-red-600">
                {bookingValidationErrors.description}
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              {description.length}/500 {t("Booking.chars")}
            </p>
          </div>

          {/* Image Upload */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <ImageIcon className="w-4 h-4" />
              {t("Booking.cargoImages")}
            </Label>
            <ImageUpload maxImages={5} onImagesChange={setCargoImages} />
            <p className="text-xs text-muted-foreground">
              {t("Booking.hints.uploadImages")}
            </p>
          </div>

          <Button
            type="button"
            onClick={handleCalculatePrice}
            variant="outline"
            className="w-full"
            disabled={feeLoading}
          >
            <Calculator className="w-4 h-4 mr-2" />
            {t("Booking.calculatePrice")}
          </Button>

          {feeLoading && (
            <div className="flex items-center gap-2 p-3">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="text-sm text-muted-foreground">
                {t("Booking.calculating")}
              </span>
            </div>
          )}

          {calculatedPrice !== null && (
            <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800">
              <div className="text-sm text-muted-foreground mb-1">
                {t("Booking.totalFee")}
              </div>
              <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                {calculatedPrice.toLocaleString("vi-VN")} ₫
              </div>
              {feeResult && (
                <div className="mt-3 text-sm text-muted-foreground">
                  <div className="font-medium mb-1">
                    {t("Booking.details")}:
                  </div>
                  <ul className="list-disc pl-5 space-y-1">
                    {Object.entries(feeResult.breakdown).map(([k, v]) => (
                      <li key={k}>{String(v)}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Additional options */}
          <Card>
            <CardHeader>
              <CardTitle>{t("Booking.optionsAndPayment")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="pickup-notes">{t("Booking.pickupNotes")}</Label>
                <Textarea
                  id="pickup-notes"
                  value={pickupNotes}
                  onChange={(e) => {
                    setPickupNotes(e.target.value);
                    if (bookingValidationErrors.pickupNotes) {
                      setBookingValidationErrors((prev) => {
                        const { pickupNotes, ...rest } = prev;
                        return rest;
                      });
                    }
                  }}
                  placeholder={t("Booking.placeholders.pickupNotes")}
                  className={
                    bookingValidationErrors.pickupNotes ? "border-red-500" : ""
                  }
                />
                {bookingValidationErrors.pickupNotes && (
                  <p className="text-xs text-red-600">
                    {bookingValidationErrors.pickupNotes}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  {pickupNotes.length}/500 {t("Booking.chars")}
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="dropoff-notes">
                  {t("Booking.dropoffNotes")}
                </Label>
                <Textarea
                  id="dropoff-notes"
                  value={dropoffNotes}
                  onChange={(e) => {
                    setDropoffNotes(e.target.value);
                    if (bookingValidationErrors.dropoffNotes) {
                      setBookingValidationErrors((prev) => {
                        const { dropoffNotes, ...rest } = prev;
                        return rest;
                      });
                    }
                  }}
                  placeholder={t("Booking.placeholders.dropoffNotes")}
                  className={
                    bookingValidationErrors.dropoffNotes ? "border-red-500" : ""
                  }
                />
                {bookingValidationErrors.dropoffNotes && (
                  <p className="text-xs text-red-600">
                    {bookingValidationErrors.dropoffNotes}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  {dropoffNotes.length}/500 {t("Booking.chars")}
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="special-instructions">
                  {t("Booking.specialInstructions")}
                </Label>
                <Textarea
                  id="special-instructions"
                  value={specialInstructions}
                  onChange={(e) => {
                    setSpecialInstructions(e.target.value);
                    if (bookingValidationErrors.specialInstructions) {
                      setBookingValidationErrors((prev) => {
                        const { specialInstructions, ...rest } = prev;
                        return rest;
                      });
                    }
                  }}
                  placeholder={t("Booking.placeholders.specialInstructions")}
                  className={
                    bookingValidationErrors.specialInstructions
                      ? "border-red-500"
                      : ""
                  }
                />
                {bookingValidationErrors.specialInstructions && (
                  <p className="text-xs text-red-600">
                    {bookingValidationErrors.specialInstructions}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  {specialInstructions.length}/1000 {t("Booking.chars")}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <input
                  id="needs-insurance"
                  type="checkbox"
                  checked={needsInsurance}
                  onChange={(e) => setNeedsInsurance(e.target.checked)}
                />
                <Label htmlFor="needs-insurance">
                  {t("Booking.needsInsurance")}
                </Label>
              </div>

              <div className="space-y-2">
                <Label htmlFor="payment-method">
                  {t("Booking.paymentMethod")}
                </Label>
                <Select
                  value={paymentMethod ?? ""}
                  onValueChange={(v) => {
                    setPaymentMethod(v || null);
                    setFormError("");
                  }}
                >
                  <SelectTrigger id="payment-method">
                    <SelectValue
                      placeholder={t("Booking.selectPaymentMethod")}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CASH">
                      {t("Booking.paymentMethods.cash")}
                    </SelectItem>
                    <SelectItem value="VNPAY">
                      {t("Booking.paymentMethods.vnpay")}
                    </SelectItem>
                    <SelectItem value="PAYPAL">
                      {t("Booking.paymentMethods.paypal")}
                    </SelectItem>
                    <SelectItem value="SIMULATION">
                      {t("Booking.paymentMethods.simulation")}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
            {/* Global Form Error */}
            {formError && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600 font-medium">{formError}</p>
              </div>
            )}
          </Card>
        </CardContent>
      </Card>

      {/* Submit */}
      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
        <Button
          type="button"
          variant="outline"
          className="flex-1 order-2 sm:order-1"
          onClick={() => router.back()}
        >
          {t("Booking.cancel")}
        </Button>
        <Button
          type="submit"
          className="flex-1 order-1 sm:order-2 bg-blue-600 hover:bg-blue-700"
          disabled={!calculatedPrice || creatingBooking}
        >
          {creatingBooking ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              {t("Booking.creatingOrder")}
            </>
          ) : (
            <>
              <Package className="w-4 h-4 mr-2" />
              {t("Booking.createOrder")}
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
