// Cargo Example Data & Types

export interface CargoRoute {
  id: number;
  from: string;
  to: string;
  basePrice: number;
  estimatedDays: number;
  distance: number;
}

export interface PackageSize {
  id: string;
  name: string;
  maxWeight: number;
  maxDimension: string;
  priceMultiplier: number;
  icon: string;
}

export interface CargoStatus {
  id: string;
  status:
    | "pending"
    | "picked_up"
    | "in_transit"
    | "at_hub"
    | "out_for_delivery"
    | "delivered"
    | "cancelled";
  label: string;
  color: string;
}

export interface SenderReceiver {
  name: string;
  phone: string;
  address: string;
}

export interface CargoOrder {
  id: string;
  trackingNumber: string;
  from: string;
  to: string;
  sender: SenderReceiver;
  receiver: SenderReceiver;
  packageSize: string;
  weight: number;
  dimensions?: {
    length: number;
    width: number;
    height: number;
  };
  description: string;
  value?: number;
  price: number;
  status: CargoStatus["status"];
  createdAt: string;
  estimatedDelivery: string;
  actualDelivery?: string;
  notes?: string;
}

// Example Routes
export const cargoRoutes: CargoRoute[] = [
  {
    id: 1,
    from: "Hà Nội",
    to: "TP. Hồ Chí Minh",
    basePrice: 50000,
    estimatedDays: 2,
    distance: 1720,
  },
  {
    id: 2,
    from: "Hà Nội",
    to: "Đà Nẵng",
    basePrice: 35000,
    estimatedDays: 1,
    distance: 760,
  },
  {
    id: 3,
    from: "TP. Hồ Chí Minh",
    to: "Đà Nẵng",
    basePrice: 40000,
    estimatedDays: 1,
    distance: 960,
  },
  {
    id: 4,
    from: "Hà Nội",
    to: "Hải Phòng",
    basePrice: 20000,
    estimatedDays: 1,
    distance: 120,
  },
  {
    id: 5,
    from: "TP. Hồ Chí Minh",
    to: "Cần Thơ",
    basePrice: 25000,
    estimatedDays: 1,
    distance: 170,
  },
  {
    id: 6,
    from: "Hà Nội",
    to: "Vinh",
    basePrice: 30000,
    estimatedDays: 1,
    distance: 290,
  },
  {
    id: 7,
    from: "TP. Hồ Chí Minh",
    to: "Nha Trang",
    basePrice: 35000,
    estimatedDays: 1,
    distance: 440,
  },
  {
    id: 8,
    from: "Đà Nẵng",
    to: "Huế",
    basePrice: 15000,
    estimatedDays: 1,
    distance: 100,
  },
];

// Package Sizes
export const packageSizes: PackageSize[] = [
  {
    id: "small",
    name: "Nhỏ",
    maxWeight: 5,
    maxDimension: "30x20x20 cm",
    priceMultiplier: 1,
    icon: "📦",
  },
  {
    id: "medium",
    name: "Vừa",
    maxWeight: 15,
    maxDimension: "50x40x40 cm",
    priceMultiplier: 1.5,
    icon: "📦📦",
  },
  {
    id: "large",
    name: "Lớn",
    maxWeight: 30,
    maxDimension: "80x60x60 cm",
    priceMultiplier: 2,
    icon: "📦📦📦",
  },
  {
    id: "extra-large",
    name: "Siêu lớn",
    maxWeight: 50,
    maxDimension: "100x80x80 cm",
    priceMultiplier: 3,
    icon: "📦📦📦📦",
  },
];

// Cargo Statuses
export const cargoStatuses: CargoStatus[] = [
  { id: "1", status: "pending", label: "Chờ xử lý", color: "gray" },
  { id: "2", status: "picked_up", label: "Đã lấy hàng", color: "blue" },
  { id: "3", status: "in_transit", label: "Đang vận chuyển", color: "yellow" },
  { id: "4", status: "at_hub", label: "Tại kho trung chuyển", color: "purple" },
  {
    id: "5",
    status: "out_for_delivery",
    label: "Đang giao hàng",
    color: "orange",
  },
  { id: "6", status: "delivered", label: "Đã giao hàng", color: "green" },
  { id: "7", status: "cancelled", label: "Đã hủy", color: "red" },
];

// Example Orders
export const exampleCargoOrders: CargoOrder[] = [
  {
    id: "1",
    trackingNumber: "BUS-CG-2025-001",
    from: "Hà Nội",
    to: "TP. Hồ Chí Minh",
    sender: {
      name: "Nguyễn Văn A",
      phone: "0901234567",
      address: "123 Đường Láng, Đống Đa, Hà Nội",
    },
    receiver: {
      name: "Trần Thị B",
      phone: "0912345678",
      address: "456 Lê Văn Việt, Quận 9, TP. HCM",
    },
    packageSize: "medium",
    weight: 12,
    dimensions: { length: 45, width: 35, height: 35 },
    description: "Quần áo, sách",
    price: 75000,
    status: "in_transit",
    createdAt: "2025-11-07",
    estimatedDelivery: "2025-11-09",
  },
  {
    id: "2",
    trackingNumber: "BUS-CG-2025-002",
    from: "TP. Hồ Chí Minh",
    to: "Đà Nẵng",
    sender: {
      name: "Lê Văn C",
      phone: "0923456789",
      address: "789 Nguyễn Huệ, Quận 1, TP. HCM",
    },
    receiver: {
      name: "Phạm Thị D",
      phone: "0934567890",
      address: "321 Trần Phú, Hải Châu, Đà Nẵng",
    },
    packageSize: "small",
    weight: 3,
    description: "Điện thoại, phụ kiện",
    value: 5000000,
    price: 40000,
    status: "delivered",
    createdAt: "2025-11-05",
    estimatedDelivery: "2025-11-06",
    actualDelivery: "2025-11-06",
  },
  {
    id: "3",
    trackingNumber: "BUS-CG-2025-003",
    from: "Hà Nội",
    to: "Đà Nẵng",
    sender: {
      name: "Hoàng Văn E",
      phone: "0945678901",
      address: "555 Giải Phóng, Hai Bà Trưng, Hà Nội",
    },
    receiver: {
      name: "Vũ Thị F",
      phone: "0956789012",
      address: "888 Ngô Quyền, Sơn Trà, Đà Nẵng",
    },
    packageSize: "large",
    weight: 25,
    description: "Đồ gia dụng",
    price: 70000,
    status: "pending",
    createdAt: "2025-11-08",
    estimatedDelivery: "2025-11-09",
  },
];

// Restricted Items
export const restrictedItems = [
  "Chất dễ cháy nổ",
  "Hóa chất nguy hiểm",
  "Vũ khí, đạn dược",
  "Chất ma túy",
  "Động vật sống",
  "Thực phẩm dễ hỏng",
  "Hàng cấm theo quy định pháp luật",
];

// Price calculation helper
export function calculateCargoPrice(
  fromLocation: string,
  toLocation: string,
  weight: number,
  packageSizeId: string
): number {
  const route = cargoRoutes.find(
    (r) => r.from === fromLocation && r.to === toLocation
  );

  if (!route) {
    return 0;
  }

  const size = packageSizes.find((s) => s.id === packageSizeId);
  const sizeMultiplier = size?.priceMultiplier || 1;

  // Base price + weight surcharge
  const weightSurcharge = weight > 5 ? (weight - 5) * 2000 : 0;

  return Math.round((route.basePrice + weightSurcharge) * sizeMultiplier);
}

// Get status info
export function getStatusInfo(status: CargoStatus["status"]): CargoStatus {
  return cargoStatuses.find((s) => s.status === status) || cargoStatuses[0];
}

import api from "./axios-instance";

// API: Check remaining capacity for a trip
export async function getRemainingCapacity(
  tripId: number
): Promise<number | null> {
  try {
    const response = await api.get(
      `api/cargo/trip/${tripId}/remaining-capacity`
    );

    console.log("✅ Remaining capacity response:", response.data);

    if (response.status === 200 && response.data.code === 200) {
      return response.data.result as number;
    }

    console.error("Failed to fetch remaining capacity:", response.data.message);
    return null;
  } catch (error) {
    console.error("❌ Error fetching remaining capacity:", error);
    return null;
  }
}

// Types for calculate fee
export interface CalculateFeeRequest {
  tripId: number;
  pickupLocationId: number;
  dropoffLocationId: number;
  weight: number;
  declaredValue?: number;
}

export interface CalculateFeeResult {
  distance: number;
  weight: number;
  declaredValue?: number;
  baseFeePerKm: number;
  feePerKg: number;
  cargoFee: number;
  insuranceFee: number;
  totalAmount: number;
  breakdown: Record<string, string>;
}

// Calculate fee using backend API
export async function calculateFee(
  payload: CalculateFeeRequest
): Promise<CalculateFeeResult | null> {
  try {
    const response = await api.post(`api/cargo/calculate-fee`, payload);

    console.log("✅ Calculate fee response:", response.data);

    if (response.status === 200 && response.data.code === 200) {
      return response.data.result as CalculateFeeResult;
    }

    console.error("Failed to calculate fee:", response.data.message);
    return null;
  } catch (error) {
    console.error("❌ Error calculating fee:", error);
    return null;
  }
}

// Types for cargo booking
export interface CargoBookingRequest {
  tripId: number;
  pickupLocationId: number;
  dropoffLocationId: number;
  senderName?: string;
  senderPhone?: string;
  senderEmail?: string;
  senderAddress?: string;
  receiverName: string;
  receiverPhone: string;
  receiverEmail?: string;
  receiverAddress?: string;
  cargoType: "DOCUMENT" | "PACKAGE" | "FRAGILE" | "ELECTRONICS" | "OTHER";
  description?: string;
  weight: number;
  dimensions?: string;
  declaredValue?: number;
  pickupNotes?: string;
  dropoffNotes?: string;
  specialInstructions?: string;
  needsInsurance?: boolean;
  images?: File[];
}

export interface CargoBookingResponse {
  cargoBookingId: number;
  cargoCode: string;
  tripId: number;
  status: string;
  senderName?: string;
  receiverName: string;
  weight: number;
  cargoFee: number;
  insuranceFee: number;
  totalAmount: number;
  paymentMethod: string;
  createdAt: string;
  uploadedImages?: {
    imageId: number;
    url: string;
    type: string;
    uploadedAt: string;
  }[];
}

// Create cargo booking with multipart/form-data
export async function createCargoBooking(
  request: CargoBookingRequest
): Promise<CargoBookingResponse | null> {
  try {
    const formData = new FormData();

    // Required fields
    formData.append("tripId", request.tripId.toString());
    formData.append("pickupLocationId", request.pickupLocationId.toString());
    formData.append("dropoffLocationId", request.dropoffLocationId.toString());
    formData.append("receiverName", request.receiverName);
    formData.append("receiverPhone", request.receiverPhone);
    formData.append("cargoType", request.cargoType);
    formData.append("weight", request.weight.toString());

    // Optional sender fields
    if (request.senderName) formData.append("senderName", request.senderName);
    if (request.senderPhone)
      formData.append("senderPhone", request.senderPhone);
    if (request.senderEmail)
      formData.append("senderEmail", request.senderEmail);
    if (request.senderAddress)
      formData.append("senderAddress", request.senderAddress);

    // Optional receiver fields
    if (request.receiverEmail)
      formData.append("receiverEmail", request.receiverEmail);
    if (request.receiverAddress)
      formData.append("receiverAddress", request.receiverAddress);

    // Optional cargo fields
    if (request.description)
      formData.append("description", request.description);
    if (request.dimensions) formData.append("dimensions", request.dimensions);
    if (request.declaredValue !== undefined)
      formData.append("declaredValue", request.declaredValue.toString());

    // Optional location notes
    if (request.pickupNotes)
      formData.append("pickupNotes", request.pickupNotes);
    if (request.dropoffNotes)
      formData.append("dropoffNotes", request.dropoffNotes);

    // Optional special instructions
    if (request.specialInstructions)
      formData.append("specialInstructions", request.specialInstructions);

    // Optional insurance
    if (request.needsInsurance !== undefined)
      formData.append("needsInsurance", request.needsInsurance.toString());

    // Images (if any)
    if (request.images && request.images.length > 0) {
      request.images.forEach((image) => {
        formData.append("images", image);
      });
    }
    console.log("Form Data Entries:");
    for (const pair of formData.entries()) {
      console.log(`${pair[0]}: ${pair[1]}`);
    }

    console.log("📦 Creating cargo booking...");

    const response = await api.post("api/cargo", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    console.log("✅ Cargo booking response:", response.data.result);

    if (response.data.code === 201 || response.status === 201) {
      return response.data.result as CargoBookingResponse;
    }

    console.error("Failed to create cargo booking:", response.data.message);
    return null;
  } catch (error) {
    console.error("❌ Error creating cargo booking:", error);
    return null;
  }
}

// Types for cargo payment
export interface CargoPaymentRequest {
  cargoBookingId: number;
  paymentMethod: "VNPAY" | "PAYPAL" | "CREDIT_CARD" | "CASH" | "SIMULATION";
}

export interface CargoPaymentResponse {
  paymentId: number;
  cargoBookingId: number | null;
  status: string;
  paymentUrl?: string;
}

// Create cargo payment
export async function createCargoPayment(
  cargoCode: string,
  request: CargoPaymentRequest
): Promise<CargoPaymentResponse | null> {
  try {
    console.log(`💳 Creating payment for cargo ${cargoCode}...`);

    const response = await api.post(`api/cargo/${cargoCode}/payment`, request);

    console.log("✅ Payment response:", response.data);

    if (response.status === 200 || response.status === 201) {
      return response.data.result as CargoPaymentResponse;
    }

    console.error("Failed to create payment:", response.data.message);
    return null;
  } catch (error) {
    console.error("❌ Error creating payment:", error);
    return null;
  }
}

// Types for cancel cargo
export interface CancelCargoRequest {
  reason: string;
}

export interface CancelCargoResponse {
  cargoBookingId: number;
  cargoCode: string;
  tripId: number;
  tripRoute: string;
  senderName: string;
  senderPhone: string;
  receiverName: string;
  receiverPhone: string;
  cargoType: string;
  cargoTypeDisplay: string;
  weight: number;
  dimensions: string;
  pickupLocationId: number;
  pickupLocationName: string;
  dropoffLocationId: number;
  dropoffLocationName: string;
  cargoFee: number;
  insuranceFee: number;
  totalAmount: number;
  status: string;
  statusDisplay: string;
  createdAt: string;
  estimatedPickupTime: string;
  estimatedDeliveryTime: string;
}

// Cancel cargo booking
export async function cancelCargoBooking(
  cargoCode: string,
  request: CancelCargoRequest
): Promise<CancelCargoResponse | null> {
  try {
    console.log(`🚫 Cancelling cargo booking ${cargoCode}...`);

    const response = await api.delete(`api/cargo/${cargoCode}`, {
      data: request,
    });

    console.log("✅ Cancel cargo response:", response.data);

    if (response.status === 200 && response.data.code === 200) {
      return response.data.result as CancelCargoResponse;
    }

    console.error("Failed to cancel cargo:", response.data.message);
    return null;
  } catch (error) {
    console.error("❌ Error cancelling cargo:", error);
    return null;
  }
}
