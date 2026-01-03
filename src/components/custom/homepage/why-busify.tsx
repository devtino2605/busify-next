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
import { motion } from "framer-motion";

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
    <section className="py-12 md:py-16 bg-gradient-to-b from-background via-secondary/20 to-background">
      <div className="max-w-7xl mx-auto px-4">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-10"
        >
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
            Why Choose Busify?
          </h2>
          <p className="text-muted-foreground">
            The easiest way to book bus tickets
          </p>
        </motion.div>

        {/* Features Grid - Compact */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
            >
              <Card className="p-4 h-full hover:shadow-lg transition-all duration-300 hover:scale-105 border hover:border-primary/30 text-center">
                <div
                  className={`inline-flex p-3 rounded-xl ${feature.bgColor} mb-3`}
                >
                  <feature.icon className={`w-5 h-5 ${feature.color}`} />
                </div>
                <h3 className="text-sm font-bold text-foreground mb-1">
                  {feature.title}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {feature.description}
                </p>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* How It Works - Horizontal Flow */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8"
        >
          <Badge
            variant="outline"
            className="mb-4 px-4 py-1 text-sm font-medium"
          >
            How It Works
          </Badge>
        </motion.div>

        <div className="relative">
          {/* Connection Line (Desktop) */}
          <div className="hidden md:block absolute top-8 left-[15%] right-[15%] h-0.5 bg-gradient-to-r from-green-400 via-primary to-green-400 opacity-30" />

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {steps.map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="relative"
              >
                <div className="flex flex-col items-center text-center">
                  {/* Number Circle */}
                  <div className="relative mb-3">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-green-600 text-white flex items-center justify-center shadow-lg">
                      <step.icon className="w-7 h-7" />
                    </div>
                    <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-background border-2 border-primary text-primary text-xs font-bold flex items-center justify-center">
                      {step.number}
                    </div>
                  </div>

                  {/* Content */}
                  <h3 className="text-sm font-bold text-foreground mb-1">
                    {step.title}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default WhyBusify;
