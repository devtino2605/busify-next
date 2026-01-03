"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { z } from "zod";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import {
  Package,
  MapPin,
  Calendar,
  Weight,
  Truck,
  Phone,
  User,
  ArrowRight,
  Clock,
  AlertCircle,
  DollarSign,
  Box,
  Ruler,
  Image as ImageIcon,
  CheckCircle,
  XCircle,
  CreditCard,
  Loader2,
} from "lucide-react";
import { createCargoPayment, cancelCargoBooking } from "@/lib/data/cargo";
import { toast } from "sonner";

// Zod schema for cancel reason validation (match backend)
const cancelReasonSchema = z.object({
  reason: z
    .string()
    .min(10, "Lý do hủy phải từ 10-500 ký tự")
    .max(500, "Lý do hủy phải từ 10-500 ký tự")
    .trim()
    .refine((val) => val.length > 0, {
      message: "Lý do hủy không được để trống",
    }),
});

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

interface CargoDetailSheetProps {
  cargo: CargoBooking | null;
  isOpen: boolean;
  onClose: () => void;
  onCargoCancelled?: () => void;
}

const getStatusInfo = (status: string) => {
  const statusMap: Record<
    string,
    { className: string; text: string; icon?: React.ReactNode }
  > = {
    PENDING: {
      className: "bg-yellow-100 text-yellow-800 border-yellow-300",
      text: "Chờ xác nhận",
      icon: <Clock className="w-4 h-4" />,
    },
    CONFIRMED: {
      className: "bg-blue-100 text-blue-800 border-blue-300",
      text: "Đã xác nhận",
      icon: <CheckCircle className="w-4 h-4" />,
    },
    PICKED_UP: {
      className: "bg-purple-100 text-purple-800 border-purple-300",
      text: "Đã lấy hàng",
    },
    IN_TRANSIT: {
      className: "bg-indigo-100 text-indigo-800 border-indigo-300",
      text: "Đang vận chuyển",
      icon: <Truck className="w-4 h-4" />,
    },
    DELIVERED: {
      className: "bg-green-100 text-green-800 border-green-300",
      text: "Đã giao hàng",
      icon: <CheckCircle className="w-4 h-4" />,
    },
    CANCELLED: {
      className: "bg-red-100 text-red-800 border-red-300",
      text: "Đã hủy",
      icon: <XCircle className="w-4 h-4" />,
    },
  };

  return (
    statusMap[status.toUpperCase()] || {
      className: "bg-gray-100 text-gray-800 border-gray-300",
      text: status,
      icon: <AlertCircle className="w-4 h-4" />,
    }
  );
};

// Calculate refund percentage for cargo
const calculateRefundPercentage = (
  createdAt: string,
  estimatedPickupTime: string
) => {
  const now = new Date();
  const bookingTime = new Date(createdAt);
  const pickup = new Date(estimatedPickupTime);

  const hoursSinceBooking =
    (now.getTime() - bookingTime.getTime()) / (1000 * 60 * 60);
  const hoursUntilPickup =
    (pickup.getTime() - now.getTime()) / (1000 * 60 * 60);

  if (hoursSinceBooking <= 24) {
    return 100;
  } else if (hoursUntilPickup >= 24) {
    return 70;
  } else {
    return 0;
  }
};

export function CargoDetailSheet({
  cargo,
  isOpen,
  onClose,
  onCargoCancelled,
}: CargoDetailSheetProps) {
  const { data: session } = useSession();
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] =
    useState<string>("VNPAY");
  const [isCancelConfirmOpen, setIsCancelConfirmOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelReasonError, setCancelReasonError] = useState<string | null>(
    null
  );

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

  const handlePayment = async () => {
    if (!cargo || !session?.user?.accessToken) {
      alert("Vui lòng đăng nhập để tiếp tục thanh toán.");
      return;
    }

    setPaymentLoading(true);

    try {
      const result = await createCargoPayment(cargo.cargoCode, {
        cargoBookingId: cargo.cargoBookingId,
        paymentMethod: selectedPaymentMethod.toUpperCase() as
          | "VNPAY"
          | "PAYPAL"
          | "CREDIT_CARD"
          | "CASH"
          | "SIMULATION",
      });

      if (!result) {
        alert("Không thể tạo link thanh toán. Vui lòng thử lại.");
        return;
      }

      console.log("✅ Payment created successfully:", result);

      if (result.paymentUrl) {
        // Real payment: Redirect to payment URL
        window.location.href = result.paymentUrl;
      } else if (result.status === "completed") {
        // SIMULATION: Payment completed immediately
        toast.success("Thanh toán thành công! Đơn hàng đã được xác nhận.");
        onClose();
        if (onCargoCancelled) {
          onCargoCancelled(); // Refresh cargo list
        }
      } else {
        // CASH or other methods without URL
        toast.info(
          "Thanh toán đã được ghi nhận. Vui lòng thanh toán khi nhận hàng."
        );
        onClose();
      }
    } catch (error) {
      console.error("❌ Error creating payment:", error);
      alert("Đã xảy ra lỗi khi tạo thanh toán. Vui lòng thử lại.");
    } finally {
      setPaymentLoading(false);
    }
  };

  const handleCancelCargo = async () => {
    if (!cargo || !session?.user?.accessToken) {
      toast.error("Vui lòng đăng nhập để hủy đơn hàng.");
      return;
    }

    // Validate with Zod
    const validation = cancelReasonSchema.safeParse({
      reason: cancelReason,
    });

    if (!validation.success) {
      const errorMessage = validation.error.issues[0]?.message;
      setCancelReasonError(errorMessage || "Lý do hủy không hợp lệ");
      toast.error(errorMessage || "Lý do hủy không hợp lệ");
      return;
    }

    // Clear error if validation passes
    setCancelReasonError(null);
    setIsCancelling(true);

    try {
      const result = await cancelCargoBooking(cargo.cargoCode, {
        reason: validation.data.reason,
      });

      if (result) {
        toast.success("Hủy đơn hàng thành công!");
        setIsCancelConfirmOpen(false);
        setCancelReason("");
        setCancelReasonError(null);
        onClose();

        // Refresh cargo list
        if (onCargoCancelled) {
          onCargoCancelled();
        }
      } else {
        toast.error("Không thể hủy đơn hàng. Vui lòng thử lại.");
      }
    } catch (error) {
      console.error("❌ Error cancelling cargo:", error);
      toast.error("Đã xảy ra lỗi khi hủy đơn hàng.");
    } finally {
      setIsCancelling(false);
    }
  };

  if (!cargo) {
    return null;
  }

  const statusInfo = getStatusInfo(cargo.status);
  const isPastPickup = new Date(cargo.estimatedPickupTime) < new Date();
  const canCancel =
    cargo.payment && cargo.status !== "CANCELLED" && !isPastPickup;
  const refundPercentage = calculateRefundPercentage(
    cargo.createdAt,
    cargo.estimatedPickupTime
  );

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-2xl overflow-y-auto"
      >
        <SheetHeader className="space-y-4 pb-6">
          <div className="flex items-center justify-between">
            <div>
              <SheetTitle className="text-xl font-bold">
                Chi tiết kiện hàng
              </SheetTitle>
              <SheetDescription className="text-sm text-gray-600">
                Mã kiện hàng:{" "}
                <span className="font-semibold">{cargo.cargoCode}</span>
              </SheetDescription>
            </div>
            <Badge
              className={`${statusInfo.className} border flex items-center gap-2 px-3 py-1.5`}
            >
              {statusInfo.icon}
              {statusInfo.text}
            </Badge>
          </div>
        </SheetHeader>

        <div className="space-y-6">
          {/* Route Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Truck className="w-5 h-5 text-blue-600" />
                Thông tin tuyến đường
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="font-semibold text-lg mb-3">{cargo.routeName}</p>
                {cargo.busOperatorName && (
                  <p className="text-sm text-gray-600 mb-3">
                    Nhà xe: {cargo.busOperatorName}
                  </p>
                )}
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <div className="flex items-start gap-2">
                      <MapPin className="w-5 h-5 text-blue-600 flex-shrink-0 mt-1" />
                      <div>
                        <p className="text-xs text-gray-600 mb-1">
                          Điểm gửi hàng
                        </p>
                        <p className="font-semibold">
                          {cargo.pickupLocationName}
                        </p>
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-8 h-8 text-blue-600 flex-shrink-0" />
                  <div className="flex-1">
                    <div className="flex items-start gap-2">
                      <MapPin className="w-5 h-5 text-green-600 flex-shrink-0 mt-1" />
                      <div>
                        <p className="text-xs text-gray-600 mb-1">
                          Điểm nhận hàng
                        </p>
                        <p className="font-semibold">
                          {cargo.dropoffLocationName}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Clock className="w-4 h-4" />
                <span>Khởi hành: {formatDateTime(cargo.departureTime)}</span>
              </div>
              {cargo.bus && (
                <div className="flex items-center justify-between p-3 bg-accent rounded-lg">
                  <div className="flex items-center gap-2">
                    <Truck className="w-4 h-4 text-gray-400" />
                    <span className="text-sm font-medium">Loại xe:</span>
                    <span className="text-sm">{cargo.bus.model}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">Biển số:</span>
                    <span className="text-sm">{cargo.bus.licensePlate}</span>
                  </div>
                </div>
              )}
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  Đặt hàng: {formatDateTime(cargo.createdAt)}
                </span>
                {cargo.deliveredAt && (
                  <span className="flex items-center gap-1 text-green-600">
                    ✓ Đã giao: {formatDateTime(cargo.deliveredAt)}
                  </span>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Sender & Receiver */}
          <div className="grid md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-purple-700 text-base">
                  <User className="w-4 h-4" />
                  Người gửi
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-gray-400" />
                  <span className="font-semibold">{cargo.senderName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-gray-400" />
                  <span>{cargo.senderPhone}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-700 text-base">
                  <User className="w-4 h-4" />
                  Người nhận
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-gray-400" />
                  <span className="font-semibold">{cargo.receiverName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-gray-400" />
                  <span>{cargo.receiverPhone}</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Cargo Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Box className="w-5 h-5 text-blue-600" />
                Chi tiết hàng hóa
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-gray-50 rounded">
                  <p className="text-xs text-gray-600 mb-1">Loại hàng</p>
                  <p className="font-semibold text-sm">
                    {cargo.cargoTypeDisplay}
                  </p>
                </div>
                <div className="p-3 bg-gray-50 rounded">
                  <p className="text-xs text-gray-600 mb-1 flex items-center gap-1">
                    <Weight className="w-3 h-3" />
                    Trọng lượng
                  </p>
                  <p className="font-semibold text-sm">{cargo.weight} kg</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Cargo Images */}
          {cargo.images && cargo.images.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <ImageIcon className="w-5 h-5 text-purple-600" />
                  Hình ảnh kiện hàng
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {cargo.images.map((imageUrl, index) => (
                    <div
                      key={index}
                      className="relative aspect-square rounded-lg overflow-hidden border border-gray-200 hover:border-blue-400 transition-colors cursor-pointer"
                      onClick={() => window.open(imageUrl, "_blank")}
                    >
                      <img
                        src={imageUrl}
                        alt={`Hình ảnh kiện hàng ${index + 1}`}
                        className="w-full h-full object-cover hover:scale-105 transition-transform"
                      />
                    </div>
                  ))}
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Nhấn vào ảnh để xem kích thước đầy đủ
                </p>
              </CardContent>
            </Card>
          )}

          {/* Payment Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <DollarSign className="w-5 h-5 text-green-600" />
                Thông tin thanh toán
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-lg">Tổng cộng</span>
                <span className="font-bold text-xl text-green-600">
                  {formatCurrency(cargo.totalAmount)}
                </span>
              </div>

              {/* Payment History */}
              {cargo.payment?.timestamp ? (
                <div className="mt-4 pt-4 border-t">
                  <h5 className="font-medium mb-3">Lịch sử thanh toán:</h5>
                  <div className="p-3 border rounded-lg bg-green-50">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">
                        {formatCurrency(cargo.payment.amount)}
                      </span>
                      <Badge variant="default" className="bg-green-600">
                        Thành công
                      </Badge>
                    </div>
                    <div className="text-sm text-gray-600 space-y-1">
                      <p>Phương thức: {cargo.payment.method}</p>
                      <p>
                        Thời gian: {formatDateTime(cargo.payment.timestamp)}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                cargo.status !== "CANCELLED" && (
                  <div className="mt-4 pt-4 border-t">
                    <div className="p-4 border border-orange-200 bg-orange-50 rounded-lg">
                      <div className="flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <p className="font-medium text-orange-900 mb-1">
                            Chưa thanh toán
                          </p>
                          <p className="text-sm text-orange-700 mb-3">
                            Vui lòng hoàn tất thanh toán để xác nhận đơn hàng
                            của bạn
                          </p>

                          {/* Payment Method Selection */}
                          <div className="mb-3">
                            <label className="text-sm font-medium text-orange-900 mb-2 block">
                              Phương thức thanh toán:
                            </label>
                            <select
                              value={selectedPaymentMethod}
                              onChange={(e) =>
                                setSelectedPaymentMethod(e.target.value)
                              }
                              className="w-full px-3 py-2 border border-orange-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                              disabled={paymentLoading}
                            >
                              <option value="VNPAY">VNPAY</option>
                              <option value="PAYPAL">PayPal</option>
                              <option value="CASH">Tiền mặt</option>
                              <option value="SIMULATION">
                                Simulation (Test)
                              </option>
                            </select>
                          </div>

                          <Button
                            onClick={handlePayment}
                            disabled={paymentLoading}
                            className="w-full bg-orange-600 hover:bg-orange-700 text-white"
                          >
                            {paymentLoading ? (
                              <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Đang xử lý...
                              </>
                            ) : (
                              <>
                                <DollarSign className="w-4 h-4 mr-2" />
                                Thanh toán {formatCurrency(cargo.totalAmount)}
                              </>
                            )}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              )}
            </CardContent>
          </Card>

          {/* Cancel Button - Only show if paid and not cancelled */}
          {canCancel && (
            <Card>
              <CardContent className="pt-6">
                <Button
                  onClick={() => setIsCancelConfirmOpen(true)}
                  disabled={isCancelling}
                  variant="destructive"
                  className="w-full"
                >
                  <XCircle className="w-4 h-4 mr-2" />
                  {isCancelling ? "Đang hủy..." : "Hủy đơn hàng"}
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </SheetContent>

      {/* Cancel Confirmation Dialog */}
      <Dialog open={isCancelConfirmOpen} onOpenChange={setIsCancelConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xác nhận hủy đơn hàng</DialogTitle>
            <DialogDescription>
              Bạn sẽ được hoàn {refundPercentage}% số tiền đã thanh toán.
              {refundPercentage === 0 &&
                " Lưu ý: Bạn sẽ không được hoàn tiền nếu hủy đơn hàng."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Cancellation Policy */}
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-blue-600" />
                Chính sách hủy đơn hàng
              </h4>
              <ul className="text-sm text-gray-700 space-y-1">
                <li>• Hủy trong 24h đầu sau khi đặt: Hoàn 100%</li>
                <li>• Hủy trước 24h khi lấy hàng: Hoàn 70%</li>
                <li>• Hủy trong 24h trước khi lấy hàng: Không hoàn tiền</li>
              </ul>
            </div>

            {/* Reason Input */}
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Lý do hủy đơn hàng <span className="text-red-500">*</span>
              </label>
              <Textarea
                placeholder="Vui lòng nhập lý do hủy đơn hàng (10-500 ký tự)..."
                value={cancelReason}
                onChange={(e) => {
                  setCancelReason(e.target.value);
                  // Clear error when user starts typing
                  if (cancelReasonError) {
                    setCancelReasonError(null);
                  }
                }}
                disabled={isCancelling}
                rows={4}
                className={cancelReasonError ? "border-red-500" : ""}
              />
              {/* Character count */}
              <div className="flex items-center justify-between text-xs">
                <span
                  className={
                    cancelReasonError ? "text-red-500" : "text-gray-500"
                  }
                >
                  {cancelReasonError || `${cancelReason.length}/500 ký tự`}
                </span>
                {cancelReason.length > 0 && cancelReason.length < 10 && (
                  <span className="text-orange-500">Tối thiểu 10 ký tự</span>
                )}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsCancelConfirmOpen(false);
                setCancelReason("");
                setCancelReasonError(null);
              }}
              disabled={isCancelling}
            >
              Đóng
            </Button>
            <Button
              variant="destructive"
              onClick={handleCancelCargo}
              disabled={
                isCancelling ||
                cancelReason.length < 10 ||
                cancelReason.length > 500
              }
            >
              {isCancelling ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Đang xử lý...
                </>
              ) : (
                "Xác nhận hủy"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Sheet>
  );
}
