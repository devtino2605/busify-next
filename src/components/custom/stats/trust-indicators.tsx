"use client";

import { useEffect, useState } from "react";
import { useInView } from "react-intersection-observer";
import CountUp from "react-countup";
import { motion } from "framer-motion";
import { Users, Bus, Star, Shield } from "lucide-react";

interface StatItem {
  icon: React.ReactNode;
  value: number;
  suffix: string;
  label: string;
  color: string;
}

const TrustIndicators = () => {
  const { ref, inView } = useInView({
    threshold: 0.3,
    triggerOnce: true,
  });

  const stats: StatItem[] = [
    {
      icon: <Users className="w-8 h-8" />,
      value: 5000000,
      suffix: "+",
      label: "Happy Customers",
      color: "from-blue-500 to-cyan-500",
    },
    {
      icon: <Bus className="w-8 h-8" />,
      value: 10000,
      suffix: "+",
      label: "Daily Trips",
      color: "from-green-500 to-emerald-500",
    },
    {
      icon: <Star className="w-8 h-8" />,
      value: 4.8,
      suffix: "★",
      label: "Average Rating",
      color: "from-yellow-500 to-orange-500",
    },
    {
      icon: <Shield className="w-8 h-8" />,
      value: 100,
      suffix: "%",
      label: "Safety Record",
      color: "from-purple-500 to-pink-500",
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring" as const,
        stiffness: 100,
        damping: 12,
      },
    },
  };

  return (
    <section
      ref={ref}
      className="py-12 sm:py-16 bg-gradient-to-b from-background to-secondary/30"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 md:gap-8"
        >
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              className="relative group h-full"
            >
              <div className="bg-card border border-border rounded-2xl p-4 sm:p-6 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 h-full flex flex-col">
                {/* Gradient background on hover */}
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-0 group-hover:opacity-10 rounded-2xl transition-opacity duration-300`}
                />

                {/* Icon with gradient */}
                <div
                  className={`relative inline-flex p-2 sm:p-3 bg-gradient-to-br ${stat.color} rounded-xl mb-3 sm:mb-4 text-white shadow-lg`}
                >
                  {stat.icon}
                </div>

                {/* Animated Number */}
                <div className="relative flex-1 flex flex-col justify-center">
                  <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-1 sm:mb-2 font-mono leading-tight">
                    {inView && (
                      <>
                        <CountUp
                          start={0}
                          end={stat.value}
                          duration={2.5}
                          decimals={stat.value < 10 ? 1 : 0}
                          separator=","
                        />
                        <span
                          className={`bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`}
                        >
                          {stat.suffix}
                        </span>
                      </>
                    )}
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-foreground font-medium leading-tight">
                    {stat.label}
                  </p>
                </div>

                {/* Animated border on hover */}
                <div
                  className={`absolute inset-0 rounded-2xl bg-gradient-to-r ${stat.color} opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10 blur-xl`}
                />
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default TrustIndicators;
