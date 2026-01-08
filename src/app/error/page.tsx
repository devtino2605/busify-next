"use client";

import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { AlertCircle, ArrowLeft, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

export default function ErrorPage() {
  const t = useTranslations("Error");
  const searchParams = useSearchParams();
  const message = searchParams.get("message") || t("unexpectedError");

  const getErrorMessage = (errorType: string) => {
    switch (errorType) {
      case "Payment failed":
        return {
          title: t("paymentFailed"),
          description: t("paymentFailedDesc"),
          icon: "payment",
        };
      case "Payment verification failed":
        return {
          title: t("verificationFailed"),
          description: t("verificationFailedDesc"),
          icon: "verification",
        };
      case "Invalid payment callback":
        return {
          title: t("invalidPayment"),
          description: t("invalidPaymentDesc"),
          icon: "invalid",
        };
      case "Missing payment information":
        return {
          title: t("missingPayment"),
          description: t("missingPaymentDesc"),
          icon: "missing",
        };
      default:
        return {
          title: t("generalError"),
          description: message,
          icon: "general",
        };
    }
  };

  const errorInfo = getErrorMessage(message);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center w-full p-4">
      <Card className="max-w-md w-full border-red-200 bg-red-50">
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-red-500 rounded-full flex items-center justify-center mb-4">
            <AlertCircle className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-xl font-bold text-red-800">
            {errorInfo.title}
          </CardTitle>
        </CardHeader>

        <CardContent className="text-center space-y-6">
          <p className="text-red-700 text-sm leading-relaxed">
            {errorInfo.description}
          </p>

          {message === "Payment failed" && (
            <div className="bg-red-100 border border-red-200 rounded-lg p-4 text-left">
              <p className="text-red-800 text-sm font-medium mb-2">
                {t("possibleReasons")}
              </p>
              <ul className="text-red-700 text-sm space-y-1 list-disc list-inside">
                <li>{t("insufficientBalance")}</li>
                <li>{t("incorrectCardInfo")}</li>
                <li>{t("bankRejected")}</li>
                <li>{t("sessionExpired")}</li>
              </ul>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <Link href="/trips" className="flex-1">
              <Button
                variant="outline"
                className="w-full border-red-300 text-red-700 hover:bg-red-100"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                {t("backToHome")}
              </Button>
            </Link>

            <Button
              onClick={() => window.history.back()}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              {t("retry")}
            </Button>
          </div>

          <div className="mt-6 pt-4 border-t border-red-200">
            <p className="text-red-600 text-xs">
              {t("needSupport")}{" "}
              <span className="font-semibold">1900 1234</span>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
