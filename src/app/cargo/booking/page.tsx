"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import CargoBookingForm from "@/components/custom/cargo/cargo-booking-form-full";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

function CargoBookingContent() {
  const searchParams = useSearchParams();

  // Get prefilled data from URL params
  const from = searchParams.get("from") || "";
  const to = searchParams.get("to") || "";
  const date = searchParams.get("date") || "";
  const tripId = searchParams.get("tripId") || "";

  return (
    <div className="fixed inset-0 top-16 bg-accent overflow-y-auto">
      <div className="container mx-auto px-4 max-w-4xl py-8">
        {/* Back button */}
        <div className="mb-6">
          <Button variant="ghost" asChild>
            <Link href={tripId ? `/trips/${tripId}` : "/cargo"}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              {tripId ? "Quay lại chuyến xe" : "Quay lại"}
            </Link>
          </Button>
        </div>

        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Đặt ký gửi hàng hóa</h1>
          {from && to && (
            <p className="text-muted-foreground">
              Tuyến:{" "}
              <span className="font-semibold">
                {from} → {to}
              </span>
              {date && (
                <>
                  {" "}
                  • Ngày: <span className="font-semibold">{date}</span>
                </>
              )}
            </p>
          )}
        </div>

        {/* Full booking form */}
        <CargoBookingForm
          prefill={{
            from,
            to,
            pickupDate: date,
            tripId,
          }}
        />
      </div>
    </div>
  );
}

export default function CargoBookingPage() {
  return (
    <Suspense
      fallback={
        <div className="fixed inset-0 top-16 bg-accent flex items-center justify-center">
          <div className="animate-pulse text-muted-foreground">Đang tải...</div>
        </div>
      }
    >
      <CargoBookingContent />
    </Suspense>
  );
}
