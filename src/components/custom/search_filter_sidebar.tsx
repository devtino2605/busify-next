"use client";

import { Button } from "../ui/button";
import { Label } from "../ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Checkbox } from "../ui/checkbox";

import { useEffect, useState } from "react";
import { Calendar28 } from "./date_picker";
import { TripFilterQuery } from "@/lib/data/trip";
import { useForm } from "react-hook-form";
import { Form, FormField, FormItem, FormLabel } from "../ui/form";
import { Input } from "../ui/input";
import { Separator } from "../ui/separator";
import { Loader2 } from "lucide-react";
import { getAllBusModelsClient } from "@/lib/data/bus";
import { getTripRoutes } from "@/lib/data/trip";
import { toast } from "sonner";
import { useTripFilter } from "@/lib/contexts/TripFilterContext";
import { useTranslations } from "next-intl";

export type SearchFilterSidebarProps = {
  onApplyFilters: (filters: TripFilterQuery | undefined) => void;
  isLoading?: boolean;
};

type FormValues = {
  startCity: undefined | string; // Changed: startLocation -> startCity
  endCity: undefined | string; // Changed: endLocation -> endCity
  departureDate: Date | undefined;
  untilTime: Date | undefined;
  busModels: undefined | string[];
  amenities: undefined | string[];
  operatorName: undefined | string;
  availableSeats?: number;
};

export type FilterLocationType = {
  locationId: number;
  locationName: string;
};

const SearchFilterSidebar = ({ callback }: { callback?: () => void }) => {
  const {
    handleApplyFilters: onApplyFilters,
    isLoading,
    query,
  } = useTripFilter();
  const [busModels, setBusModels] = useState<string[] | undefined>([]);
  const [routes, setRoutes] = useState<{ [key: string]: string[] }>({});

  const amenities: string[] = [
    "Wifi",
    "Máy lạnh",
    "Nước uống",
    "Đồ ăn nhẹ",
    "Ổ cắm sạc",
  ];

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

  const form = useForm<FormValues>({
    defaultValues: {
      startCity: query?.startCity,
      endCity: query?.endCity,
      departureDate: parseDate(query?.departureDate),
      untilTime: parseDate(query?.untilTime),
      busModels: query?.busModels ?? [],
      amenities: query?.amenities ?? [],
      operatorName: query?.operatorName ?? "",
      availableSeats: query?.availableSeats ?? 1,
    },
  });

  const startCities = Object.keys(routes);
  const selectedStartCity = form.watch("startCity");
  const endCities = selectedStartCity ? routes[selectedStartCity] || [] : [];

  const messageCallback = (message: string) => {
    toast.info(message);
  };

  useEffect(() => {
    const fetchData = async () => {
      const [fetchedBusModels, fetchedRoutes] = await Promise.all([
        getAllBusModelsClient({
          callback: messageCallback,
          localeMessage: "Failed to fetch bus models",
        }),
        getTripRoutes({
          callback: messageCallback,
          localeMessage: "Failed to fetch routes",
        }),
      ]);

      setBusModels(fetchedBusModels);
      setRoutes(fetchedRoutes.routes);
    };

    fetchData();
  }, []);

  console.log("🚍 Bus Models:", routes);

  const handleApplyFilters = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = form.getValues();
    const filterData = {
      startCity: formData.startCity,
      endCity: formData.endCity,
      departureDate: formatDateForAPI(formData.departureDate),
      untilTime: formatDateForAPI(formData.untilTime),
      busModels: formData.busModels,
      amenities: formData.amenities,
      operatorName: formData.operatorName,
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      availableSeats: 1,
    };
    console.log("🔍 FILTER DATA SENT:", filterData);
    onApplyFilters(filterData);
  };

  const t = useTranslations();

  return (
    <div className="space-y-6">
      <Form {...form}>
        <form onSubmit={handleApplyFilters} className="space-y-6">
          {/* Action Buttons - Moved to top for better UX */}
          <div className="pt-2 pb-4 space-y-3 border-b border-gray-200">
            <FormItem>
              <Button
                aria-label={t("Filter.applyFilters")}
                className="w-full bg-green-600 hover:bg-green-700"
                type="button"
                disabled={isLoading}
                onClick={() => {
                  const formData = form.getValues();
                  callback?.();
                  onApplyFilters({
                    startCity: formData.startCity,
                    endCity: formData.endCity,
                    departureDate: formatDateForAPI(formData.departureDate),
                    untilTime: formatDateForAPI(formData.untilTime),
                    busModels: formData.busModels,
                    amenities: formData.amenities,
                    operatorName: formData.operatorName,
                    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
                    availableSeats: formData.availableSeats ?? 1,
                  });
                }}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {t("Filter.applying")}
                  </>
                ) : (
                  t("Filter.applyFilters")
                )}
              </Button>
            </FormItem>
            <FormItem>
              <Button
                aria-label={t("Filter.reset")}
                variant="outline"
                className="w-full"
                type="button"
                disabled={isLoading}
                onClick={() => {
                  form.reset({
                    startCity: undefined,
                    endCity: undefined,
                    departureDate: undefined,
                    untilTime: undefined,
                    operatorName: undefined,
                    busModels: [],
                    amenities: [],
                    availableSeats: 1,
                  });
                  callback?.();
                  onApplyFilters({
                    startCity: undefined,
                    endCity: undefined,
                    departureDate: undefined,
                    untilTime: undefined,
                    operatorName: undefined,
                    busModels: [],
                    amenities: [],
                    availableSeats: 1,
                    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
                  });
                }}
              >
                {t("Filter.reset")}
              </Button>
            </FormItem>
          </div>

          <FormField
            control={form.control}
            name="startCity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("Filter.startLocation")}</FormLabel>
                <Select
                  value={field.value || ""}
                  onValueChange={(value) => {
                    field.onChange(value);
                    form.setValue("endCity", undefined);
                  }}
                >
                  <SelectTrigger className="bg-gray-50 w-full">
                    <SelectValue placeholder="Select Location" />
                  </SelectTrigger>
                  <SelectContent>
                    {startCities.map((city) => (
                      <SelectItem key={city} value={city}>
                        {city}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="endCity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("Filter.endLocation")}</FormLabel>
                <Select
                  value={field.value || ""}
                  onValueChange={field.onChange}
                  disabled={!selectedStartCity}
                >
                  <SelectTrigger className="bg-gray-50 w-full">
                    <SelectValue placeholder={`${t("Filter.endLocation")}`} />
                  </SelectTrigger>
                  <SelectContent>
                    {endCities.map((city) => (
                      <SelectItem key={city} value={city}>
                        {city}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormItem>
            )}
          />

          <Separator />

          <FormField
            control={form.control}
            name="departureDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("Filter.departureDate")}</FormLabel>
                <Calendar28
                  picker={{
                    placeholder: t("Filter.selectDate"),
                    initialDate: field.value,
                    onDateChange: (date) => field.onChange(date),
                  }}
                />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="untilTime"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("Filter.untilTime")}</FormLabel>
                <Calendar28
                  picker={{
                    placeholder: t("Filter.selectDate"),
                    initialDate: field.value,
                    onDateChange: (date) => field.onChange(date),
                  }}
                />
              </FormItem>
            )}
          />

          <Separator />

          <FormField
            control={form.control}
            name="operatorName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("Filter.operatorName")}</FormLabel>
                <Input
                  placeholder={t("Filter.enterOperator")}
                  value={field.value || ""}
                  onChange={field.onChange}
                />
              </FormItem>
            )}
          />

          <Separator />

          <FormField
            control={form.control}
            name="busModels"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("Filter.busModels")}</FormLabel>
                <div className="space-y-3">
                  {busModels?.map((model) => (
                    <div key={model} className="flex items-center space-x-3">
                      <Checkbox
                        id={`model-${model}`}
                        checked={field.value?.includes(model)}
                        onCheckedChange={(checked) => {
                          const currentValue = field.value || [];
                          if (checked) {
                            field.onChange([...currentValue, model]);
                          } else {
                            field.onChange(
                              currentValue.filter((m: string) => m !== model)
                            );
                          }
                        }}
                      />
                      <Label
                        htmlFor={`model-${model}`}
                        className="text-sm font-normal cursor-pointer"
                      >
                        {model}
                      </Label>
                    </div>
                  ))}
                </div>
              </FormItem>
            )}
          />

          <Separator />

          <FormField
            control={form.control}
            name="amenities"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("Filter.amenities")}</FormLabel>
                <div className="space-y-3">
                  {amenities.map((amenity) => (
                    <div key={amenity} className="flex items-center space-x-3">
                      <Checkbox
                        id={`amenity-${amenity}`}
                        checked={field.value?.includes(amenity)}
                        onCheckedChange={(checked) => {
                          const currentValue = field.value || [];
                          if (checked) {
                            field.onChange([...currentValue, amenity]);
                          } else {
                            field.onChange(
                              currentValue.filter((a: string) => a !== amenity)
                            );
                          }
                        }}
                      />
                      <Label
                        htmlFor={`amenity-${amenity}`}
                        className="text-sm font-normal cursor-pointer"
                      >
                        {amenity}
                      </Label>
                    </div>
                  ))}
                </div>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="availableSeats"
            render={({ field }) => (
              <FormItem>
                <Label htmlFor="availableSeats">
                  {t("Filter.availableSeats")}
                </Label>
                <Input
                  type="number"
                  value={field.value}
                  onChange={field.onChange}
                />
              </FormItem>
            )}
          />

          <Separator />
        </form>
      </Form>
    </div>
  );
};

export default SearchFilterSidebar;
