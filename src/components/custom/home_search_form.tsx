"use client";

import { useForm } from "react-hook-form";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import { useTripFilter } from "@/lib/contexts/TripFilterContext";
import { useRouter } from "next/navigation";
import { Combobox } from "../ui/combobox";
import { Button } from "../ui/button";
import { Calendar28 } from "./date_picker";
import { useTranslations } from "next-intl";
import { Search } from "lucide-react";

type HomeSearchFormValues = {
  departureDate?: Date | undefined;
  untilTime?: Date | undefined;
  startCity?: string | undefined;
  endCity?: string | undefined;
  availableSeats?: number;
};

const HomeSearchForm = ({
  routes,
}: {
  routes: { [key: string]: string[] };
}) => {
  const t = useTranslations();
  const filter = useTripFilter();
  const navigate = useRouter();

  // Helper to parse string date back to Date object
  const parseDate = (dateStr: string | undefined): Date | undefined => {
    if (!dateStr) return undefined;
    return new Date(dateStr);
  };

  // Helper function to format date to YYYY-MM-DD in local timezone
  const formatDateForAPI = (date: Date | undefined): string | undefined => {
    if (!date) return undefined;

    // Get local date components
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const seconds = String(date.getSeconds()).padStart(2, "0");

    // Return ISO-like format in local timezone
    return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
  };

  const form = useForm<HomeSearchFormValues>({
    defaultValues: {
      departureDate: parseDate(filter.query?.departureDate),
      untilTime: parseDate(filter.query?.untilTime),
      startCity: filter.query?.startCity,
      endCity: filter.query?.endCity,
      availableSeats: filter.query?.availableSeats || 1,
    },
  });

  const startCities = Object.keys(routes);
  const selectedStartCity = form.watch("startCity");
  const endCities = selectedStartCity ? routes[selectedStartCity] || [] : [];

  const onSubmit = async () => {
    const allValues = form.getValues();
    filter.handleApplyFilters({
      departureDate: formatDateForAPI(allValues.departureDate),
      untilTime: formatDateForAPI(allValues.untilTime),
      startCity: allValues.startCity,
      endCity: allValues.endCity,
      availableSeats: allValues.availableSeats ?? 1,
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    });
    navigate.push("/trips");
  };

  return (
    <Form {...form}>
      <form
        className="flex lg:flex-row flex-col justify-center items-center gap-4"
        onSubmit={form.handleSubmit(onSubmit)}
      >
        <FormField
          control={form.control}
          name="startCity"
          render={({ field }) => (
            <FormItem className="relative group w-full lg:w-64">
              <FormLabel className="text-sm font-semibold text-foreground">
                {t("Home.from")}
              </FormLabel>
              <FormControl>
                <div className="relative">
                  <Combobox
                    options={startCities.map((city) => ({
                      value: city,
                      label: city,
                    }))}
                    value={field.value}
                    onValueChange={(value) => {
                      field.onChange(value);
                      form.setValue("endCity", undefined);
                    }}
                    placeholder={t("Home.selectDeparture")}
                    searchPlaceholder={t("Home.searchLocations")}
                    emptyMessage={t("Home.noLocationsFound")}
                  />
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="endCity"
          render={({ field }) => (
            <FormItem className="relative group w-full lg:w-64">
              <FormLabel className="text-sm font-semibold text-foreground">
                {t("Home.to")}
              </FormLabel>
              <FormControl>
                <div className="relative">
                  <Combobox
                    options={endCities.map((city) => ({
                      value: city,
                      label: city,
                    }))}
                    value={field.value}
                    onValueChange={(value) => field.onChange(value)}
                    placeholder={t("Home.selectDestination")}
                    searchPlaceholder={t("Home.searchLocations")}
                    emptyMessage={t("Home.noLocationsFound")}
                    disabled={!selectedStartCity}
                  />
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          name="departureDate"
          control={form.control}
          render={({ field }) => (
            <FormItem className="relative group w-full lg:w-64">
              <Calendar28
                picker={{
                  placeholder: t("Home.departDate"),
                  label: t("Home.departDate"),
                  initialDate: field.value,
                  onDateChange: (date) => field.onChange(date),
                }}
              />
              <FormMessage />
            </FormItem>
          )}
        />
        <FormItem className="mt-6">
          <Button
            aria-label="Search"
            type="submit"
            className="relative col-span-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-8 py-6 rounded-lg font-bold text-base shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-105 group overflow-hidden"
            disabled={filter.isLoading}
          >
            {/* Animated background */}
            <div className="absolute inset-0 bg-gradient-to-r from-green-400 to-emerald-400 opacity-0 group-hover:opacity-20 transition-opacity duration-300" />

            {/* Button content */}
            <div className="relative flex items-center gap-2">
              <Search className="w-5 h-5" />
              <span className="inline-block">
                {filter.isLoading ? "Searching..." : t("Common.search")}
              </span>
            </div>
          </Button>
        </FormItem>
      </form>
    </Form>
  );
};

export default HomeSearchForm;
