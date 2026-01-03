"use client";

import { Package, TrendingUp, Shield, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useTranslations } from "next-intl";

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

function FeatureCard({ icon, title, description }: FeatureCardProps) {
  return (
    <div className="text-center p-6 rounded-lg border bg-card hover:shadow-md transition">
      <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 mb-4">
        {icon}
      </div>
      <h3 className="font-semibold mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

export default function CargoSection() {
  const t = useTranslations("Cargo");
  const tFeatures = useTranslations("Cargo.features");

  return (
    <section className="py-16 bg-gradient-to-b from-background to-blue-50/20 dark:to-blue-950/10">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-900 mb-4">
            <Package className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          </div>
          <h2 className="text-3xl font-bold mb-4">{t("title")}</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            {t("subtitle")}
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <FeatureCard
            icon={<TrendingUp className="w-6 h-6" />}
            title={tFeatures("affordable")}
            description={tFeatures("affordableDesc")}
          />
          <FeatureCard
            icon={<Clock className="w-6 h-6" />}
            title={tFeatures("fast")}
            description={tFeatures("fastDesc")}
          />
          <FeatureCard
            icon={<Shield className="w-6 h-6" />}
            title={tFeatures("safe")}
            description={tFeatures("safeDesc")}
          />
          <FeatureCard
            icon={<Package className="w-6 h-6" />}
            title={tFeatures("easy")}
            description={tFeatures("easyDesc")}
          />
        </div>

        {/* CTA */}
        <div className="text-center">
          <Button asChild size="lg">
            <Link href="/cargo">{t("sendNow")} →</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
