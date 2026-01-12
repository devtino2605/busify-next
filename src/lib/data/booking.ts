import api, { ApiFnParams } from "./axios-instance";

export interface BookingData {
  trip_id: string;
  booking_id: string;
  route_name: string;
  operator_name: string;
  departure_time: string;
  arrival_time: string;
  departure_name: string;
  arrival_name: string;
  booking_code: string;
  status: string;
  total_amount: number;
  booking_date: string;
  ticket_count: number;
  payment_method: string;
  selling_method: string;
}

export interface BookingResponse {
  result: BookingData[];
  pageNumber: number;
  pageSize: number;
  totalRecords: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface RefundResponseDTO {
  refundId: number;
  refundAmount: number;
  cancellationFee: number;
  netRefundAmount: number;
  refundReason: string;
  status: string;
  refundTransactionCode: string;
  gatewayRefundId: string;
  requestedAt: string;
  processedAt: string;
  completedAt: string;
  gatewayResponse: string;
  notes: string;
}

export interface BookingDetailResponse {
  trip_id: string;
  passenger_name: string;
  phone: string;
  email: string;
  address: string;
  guestFullName: string;
  guestEmail: string;
  guestPhone: string;
  guestAddress: string;
  booking_id: string;
  booking_code: string;
  route_start: {
    name: string;
    address: string;
    city: string;
  };
  route_end: {
    name: string;
    address: string;
    city: string;
  };
  operator_name: string;
  driver_name?: string;
  driver_phone?: string;
  departure_time: string;
  arrival_estimate_time: string;
  bus: {
    model: string;
    license_plate: string;
  };
  tickets: Array<{
    seat_number: string;
    ticket_code: string;
  }>;
  status: string;
  payment_info: {
    amount: number;
    method: string;
    timestamp: string;
  };
  refunds?: RefundResponseDTO[];
}

export async function getBookingHistory(params: {
  page: number;
  size: number;
  accessToken: string;
  callback: (message: string) => void;
  localeMessage?: string;
  status?: string;
}): Promise<BookingResponse> {
  const queryParams = new URLSearchParams({
    page: params.page.toString(),
    size: params.size.toString(),
  });
  if (params.status) {
    queryParams.append("status", params.status);
  }
  const response = await api.get(`api/bookings?${queryParams.toString()}`, {
    headers: {
      Authorization: `Bearer ${params.accessToken}`,
    },
  });
  if (response.status !== 200) {
    params.callback(
      response.data.message ??
        params.localeMessage ??
        "Failed to fetch booking history"
    );
  }

  console.log("✅ Booking history response:", response.data);
  return response.data.result;
}

export async function getBookingDetails(
  params: ApiFnParams
): Promise<BookingDetailResponse> {
  const response = await api.get(`api/bookings/${params.bookingCode}`);
  if (response.status !== 200) {
    params.callback(
      response.data.message ??
        params.localeMessage ??
        "Failed to fetch booking details"
    );
  }
  return response.data.result[0];
}

// Thêm hàm mới để tải vé PDF
export async function downloadBookingPdf(params: {
  bookingCode: string;
  accessToken: string;
  callback: (message: string) => void;
  localeMessage?: string;
}): Promise<Blob | null> {
  try {
    const response = await api.get(`api/bookings/${params.bookingCode}/pdf`, {
      headers: {
        Authorization: `Bearer ${params.accessToken}`,
      },
      responseType: "blob", // Yêu cầu axios trả về dữ liệu dạng blob
    });

    if (response.status !== 200) {
      params.callback(
        params.localeMessage ?? "Không thể tải vé. Vui lòng thử lại."
      );
      return null;
    }
    return response.data;
  } catch (error) {
    console.error("Error downloading PDF:", error);
    params.callback(
      params.localeMessage ?? "Có lỗi xảy ra khi tải vé. Vui lòng thử lại."
    );
    return null;
  }
}

// Thêm hàm mới để hủy vé
export async function cancelBooking(params: {
  bookingCode: string;
  accessToken: string;
  callback: (message: string) => void;
  localeMessage?: string;
}): Promise<boolean> {
  try {
    const response = await api.delete(`api/bookings/${params.bookingCode}`, {
      headers: {
        Authorization: `Bearer ${params.accessToken}`,
      },
    });
    if (response.status !== 200) {
      params.callback(
        response.data.message ??
          params.localeMessage ??
          "Không thể hủy vé. Vui lòng thử lại."
      );
      return false;
    }
    return true;
  } catch (error) {
    console.error("Error cancelling booking:", error);
    params.callback(
      params.localeMessage ?? "Không thể hủy vé. Vui lòng thử lại."
    );
    return false;
  }
}
