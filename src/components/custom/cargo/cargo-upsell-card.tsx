"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Package, TrendingUp, Shield } from "lucide-react";
import Link from "next/link";

interface CargoUpsellCardProps {
  tripRoute: {
    from: string;
    to: string;
  };
  departureDate?: string;
  tripId?: string;
}

export default function CargoUpsellCard({
  tripRoute,
  departureDate,
  tripId,
}: CargoUpsellCardProps) {
  return (
    <>
      <Card className="border-2 border-blue-100 dark:border-blue-900 bg-gradient-to-br from-blue-50/50 to-background dark:from-blue-950/20 dark:to-background hover:shadow-lg transition-shadow">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <Package className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <span>Gửi hàng cùng chuyến</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Bạn có hàng cần gửi đến{" "}
            <span className="font-semibold">{tripRoute.to}</span>? Tiết kiệm chi
            phí với dịch vụ ký gửi.
          </p>

          {/* Benefits */}
          <div className="space-y-2">
            <div className="flex items-start gap-2 text-sm">
              <TrendingUp className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <span>Giá rẻ hơn 30% so với vận chuyển riêng</span>
            </div>
            <div className="flex items-start gap-2 text-sm">
              <Shield className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <span>Bảo hiểm toàn bộ hành trình</span>
            </div>
            <div className="flex items-start gap-2 text-sm">
              <Package className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <span>Giao hàng cùng ngày xe đến</span>
            </div>
          </div>

          <Link
            href={`/cargo/booking?from=${encodeURIComponent(
              tripRoute.from
            )}&to=${encodeURIComponent(tripRoute.to)}${
              departureDate ? `&date=${encodeURIComponent(departureDate)}` : ""
            }${tripId ? `&tripId=${encodeURIComponent(tripId)}` : ""}`}
            className="w-full inline-flex justify-center bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded"
          >
            Gửi hàng cùng chuyến
          </Link>

          <p className="text-xs text-center text-muted-foreground">
            Miễn phí lấy hàng tận nơi tại {tripRoute.from}
          </p>
        </CardContent>
      </Card>
    </>
  );
}
