"use client";

import { Search, Calendar, CreditCard, Ticket } from "lucide-react";
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";

const steps = [
  {
    icon: Search,
    title: "Search Routes",
    description: "Enter your departure and destination cities",
    color: "text-blue-600 dark:text-blue-400",
    bgColor: "bg-blue-100 dark:bg-blue-950",
    number: "01",
  },
  {
    icon: Calendar,
    title: "Choose Date",
    description: "Pick your preferred travel date and time",
    color: "text-green-600 dark:text-green-400",
    bgColor: "bg-green-100 dark:bg-green-950",
    number: "02",
  },
  {
    icon: CreditCard,
    title: "Make Payment",
    description: "Secure payment with multiple options",
    color: "text-purple-600 dark:text-purple-400",
    bgColor: "bg-purple-100 dark:bg-purple-950",
    number: "03",
  },
  {
    icon: Ticket,
    title: "Get Your Ticket",
    description: "Receive e-ticket instantly via email",
    color: "text-orange-600 dark:text-orange-400",
    bgColor: "bg-orange-100 dark:bg-orange-950",
    number: "04",
  },
];

const HowItWorks = () => {
  return (
    <section className="py-16 bg-gradient-to-b from-secondary/30 to-background">
      <div className="max-w-7xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            How It Works
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Book your bus ticket in 4 simple steps
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          {/* Connection Lines (Desktop) */}
          <div className="hidden lg:block absolute top-20 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-400 via-purple-400 to-orange-400 opacity-20 z-0" />

          {steps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.15 }}
              className="relative z-10"
            >
              <Card className="p-6 text-center hover:shadow-xl transition-all duration-300 hover:scale-105 border-2 hover:border-primary/30 h-full">
                {/* Number Badge */}
                <div className="absolute -top-4 -right-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-green-600 text-white font-black text-lg flex items-center justify-center shadow-lg">
                    {step.number}
                  </div>
                </div>

                {/* Icon */}
                <div
                  className={`inline-flex p-4 rounded-2xl ${step.bgColor} mb-4`}
                >
                  <step.icon className={`w-8 h-8 ${step.color}`} />
                </div>

                {/* Content */}
                <h3 className="text-xl font-bold text-foreground mb-3">
                  {step.title}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {step.description}
                </p>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="text-center mt-12"
        >
          <p className="text-muted-foreground mb-4">
            Ready to start your journey?
          </p>
          <div className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-full font-semibold shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-105 cursor-pointer">
            <Search className="w-5 h-5" />
            <span>Search Buses Now</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default HowItWorks;
