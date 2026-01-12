"use client";

import { toast as sonnerToast } from "sonner";
import { CheckCircle2, AlertCircle, Info, XCircle, Zap } from "lucide-react";

export const toast = {
  success: (message: string, description?: string) => {
    sonnerToast.success(message, {
      description,
      icon: <CheckCircle2 className="w-5 h-5 text-green-500" />,
      className: "bg-green-50 dark:bg-green-950 border-green-200",
      duration: 3000,
    });
  },

  error: (message: string, description?: string) => {
    sonnerToast.error(message, {
      description,
      icon: <XCircle className="w-5 h-5 text-red-500" />,
      className: "bg-red-50 dark:bg-red-950 border-red-200",
      duration: 4000,
    });
  },

  warning: (message: string, description?: string) => {
    sonnerToast.warning(message, {
      description,
      icon: <AlertCircle className="w-5 h-5 text-yellow-500" />,
      className: "bg-yellow-50 dark:bg-yellow-950 border-yellow-200",
      duration: 3500,
    });
  },

  info: (message: string, description?: string) => {
    sonnerToast.info(message, {
      description,
      icon: <Info className="w-5 h-5 text-blue-500" />,
      className: "bg-blue-50 dark:bg-blue-950 border-blue-200",
      duration: 3000,
    });
  },

  booking: (message: string, description?: string) => {
    sonnerToast(message, {
      description,
      icon: <Zap className="w-5 h-5 text-orange-500" />,
      className:
        "bg-gradient-to-r from-orange-50 to-yellow-50 dark:from-orange-950 dark:to-yellow-950 border-orange-200",
      duration: 2000,
    });
  },

  promise: <T,>(
    promise: Promise<T>,
    {
      loading,
      success,
      error,
    }: {
      loading: string;
      success: string | ((data: T) => string);
      error: string | ((error: any) => string);
    }
  ) => {
    return sonnerToast.promise(promise, {
      loading,
      success,
      error,
    });
  },
};

