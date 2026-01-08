"use client";

import {
  Shield,
  Clock,
  DollarSign,
  Zap,
  Search,
  Calendar,
  CreditCard,
  Ticket,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

// Condensed features - most important ones only
const features = [
  {
    icon: Shield,
    title: "Safe & Secure",
    description: "100% payment protection",
    color: "text-blue-600 dark:text-blue-400",
    bgColor: "bg-blue-100 dark:bg-blue-950",
  },
  {
    icon: DollarSign,
    title: "Best Prices",
    description: "Lowest fares guaranteed",
    color: "text-green-600 dark:text-green-400",
    bgColor: "bg-green-100 dark:bg-green-950",
  },
  {
    icon: Zap,
    title: "Instant Booking",
    description: "Book in seconds",
    color: "text-yellow-600 dark:text-yellow-400",
    bgColor: "bg-yellow-100 dark:bg-yellow-950",
  },
  {
    icon: Clock,
    title: "24/7 Support",
    description: "Always here to help",
    color: "text-purple-600 dark:text-purple-400",
    bgColor: "bg-purple-100 dark:bg-purple-950",
  },
];

// How it works steps
const steps = [
  {
    icon: Search,
    title: "Search",
    description: "Find your route",
    number: "1",
  },
  {
    icon: Calendar,
    title: "Select",
    description: "Pick date & seat",
    number: "2",
  },
  {
    icon: CreditCard,
    title: "Pay",
    description: "Secure checkout",
    number: "3",
  },
  {
    icon: Ticket,
    title: "Travel",
    description: "Get e-ticket",
    number: "4",
  },
];

const WhyBusify = () => {
  return (
    <section className="py-8 sm:py-10 md:py-12 lg:py-16 bg-gradient-to-b from-background via-secondary/20 to-background">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6">
        {/* Section Header */}
        <div className="text-center mb-6 sm:mb-8 md:mb-10 animate-fadeIn">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground mb-2 px-2">
            Why Choose Busify?
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground px-2">
            The easiest way to book bus tickets
          </p>
        </div>

        {/* Features Grid - Compact */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-8 sm:mb-10 md:mb-12">
          {features.map((feature, index) => (
            <div
              key={index}
              className="animate-fadeInUp"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <Card className="p-3 sm:p-4 h-full hover:shadow-lg transition-all duration-300 hover:scale-105 border hover:border-primary/30 text-center">
                <div
                  className={`inline-flex p-2 sm:p-3 rounded-xl ${feature.bgColor} mb-2 sm:mb-3`}
                >
                  <feature.icon
                    className={`w-4 h-4 sm:w-5 sm:h-5 ${feature.color}`}
                  />
                </div>
                <h3 className="text-xs sm:text-sm font-bold text-foreground mb-1">
                  {feature.title}
                </h3>
                <p className="text-[10px] sm:text-xs text-muted-foreground">
                  {feature.description}
                </p>
              </Card>
            </div>
          ))}
        </div>

        {/* How It Works - Horizontal Flow */}
        <div className="text-center mb-6 sm:mb-8 animate-fadeIn">
          <Badge
            variant="outline"
            className="mb-4 px-3 sm:px-4 py-1 text-xs sm:text-sm font-medium"
          >
            How It Works
          </Badge>
        </div>

        <div className="relative">
          {/* Connection Line (Desktop) */}
          <div className="hidden md:block absolute top-8 left-[15%] right-[15%] h-0.5 bg-gradient-to-r from-green-400 via-primary to-green-400 opacity-30" />

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
            {steps.map((step, index) => (
              <div
                key={index}
                className="relative animate-fadeInUp"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex flex-col items-center text-center">
                  {/* Number Circle */}
                  <div className="relative mb-2 sm:mb-3">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-full bg-gradient-to-br from-primary to-green-600 text-white flex items-center justify-center shadow-lg">
                      <step.icon className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7" />
                    </div>
                    <div className="absolute -top-1 -right-1 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-background border-2 border-primary text-primary text-[10px] sm:text-xs font-bold flex items-center justify-center">
                      {step.number}
                    </div>
                  </div>

                  {/* Content */}
                  <h3 className="text-xs sm:text-sm font-bold text-foreground mb-1">
                    {step.title}
                  </h3>
                  <p className="text-[10px] sm:text-xs text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out forwards;
        }

        .animate-fadeInUp {
          animation: fadeInUp 0.4s ease-out forwards;
          opacity: 0;
        }
      `}</style>
    </section>
  );
};

export default WhyBusify;
