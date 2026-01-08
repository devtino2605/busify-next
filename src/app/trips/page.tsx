"use client";

import TripItem from "@/components/custom/trip/trip_item";
import TripSkeleton from "@/components/custom/trip/trip_skeleton";
import { useTripFilter } from "@/lib/contexts/TripFilterContext";
import { Filter, Search } from "lucide-react";
import SearchFilterSidebar from "@/components/custom/search_filter_sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import LocaleText from "@/components/custom/locale_text";
import Pager from "@/components/custom/trip/pager";
import TripSortControls from "@/components/custom/trip/trip_sort_controls";
import { getAllLocationsClient } from "@/lib/data/location";
import StickySearchBar from "@/components/custom/mobile/sticky-search-bar";
import LiveBookingNotifier from "@/components/custom/animations/live-booking-notifier";
import React from "react";

const AppPage = () => {
  const { trips, isLoading, query } = useTripFilter();
  const [filterOpen, setFilterOpen] = React.useState(false);
  const [locations, setLocations] = React.useState<{ [key: number]: string }>(
    {}
  );

  React.useEffect(() => {
    const fetchLocations = async () => {
      try {
        const locs = await getAllLocationsClient({
          callback: (message: string) => console.error(message),
        });
        const locationMap: { [key: number]: string } = {};
        locs.forEach((loc) => {
          locationMap[loc.locationId] = loc.locationName;
        });
        setLocations(locationMap);
      } catch (error) {
        console.error("Failed to fetch locations:", error);
      }
    };
    fetchLocations();
  }, []);

  const getLocationName = (id?: string) => {
    return id ? id : "";
  };

  const getTripTitle = () => {
    if (query?.startCity && query?.endCity) {
      return (
        <span>
          {query.startCity} → {query.endCity}
        </span>
      );
    }
    return <LocaleText string="available" name="Trips" />;
  };

  return (
    <>
      {/* Sticky Search Bar for Mobile */}
      <StickySearchBar />

      {/* Live Booking Notifications */}
      <LiveBookingNotifier enabled={true} />

      <div className="flex lg:flex-row flex-col items-start">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block w-80 shrink-0 sticky top-20 h-[calc(100vh-5rem)]">
          <Card className="h-full overflow-y-auto overflow-x-hidden scrollbar-hide rounded-none border-r">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Filter className="w-4 h-4" />
                <LocaleText string="search" name="Trips" />
                &
                <LocaleText string="filter" name="Trips" />
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <SearchFilterSidebar />
            </CardContent>
          </Card>
        </div>

        {/* Mobile Filter Button - Fixed at bottom */}
        <div className="lg:hidden fixed bottom-4 left-4 right-4 z-40">
          <Sheet open={filterOpen} onOpenChange={setFilterOpen}>
            <SheetTrigger asChild>
              <Button
                aria-label="Open Filter"
                className="w-full shadow-lg bg-primary text-primary-foreground"
                size="lg"
              >
                <Filter className="w-5 h-5 mr-2" />
                <LocaleText string="filter" name="Trips" />
              </Button>
            </SheetTrigger>
            <SheetContent
              className="overflow-y-auto p-4 h-full rounded"
              side="bottom"
            >
              <SheetHeader>
                <SheetTitle className="flex items-center">
                  <Search className="w-5 h-5 mr-2" />
                  <LocaleText string="search" name="Trips" />
                  &
                  <LocaleText string="filter" name="Trips" />
                </SheetTitle>
                <SheetDescription>
                  <LocaleText string="searchTitle" name="Trips" />
                </SheetDescription>
              </SheetHeader>
              <SearchFilterSidebar callback={() => setFilterOpen(false)} />
            </SheetContent>
          </Sheet>
        </div>

        {/* Main Content Area */}
        <div className="min-h-screen w-full bg-background">
          <div className="px-3 sm:px-4 py-4 sm:py-6 pb-24 lg:pb-6">
            {/* Results Summary and Sort Controls */}
            <div className="mb-4 sm:mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-foreground">
                  {getTripTitle()}
                </h1>
                <p className="text-sm sm:text-base text-muted-foreground mt-1 sm:mt-2">
                  <LocaleText string="found" name="Trips" /> {trips.length}{" "}
                  <LocaleText string="foundRex" name="Trips" />
                </p>
              </div>
              <TripSortControls />
            </div>

            {/* Trip Results */}
            <div>
              {isLoading ? (
                // Loading skeleton - fewer on mobile
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
                  {[1, 2, 3, 4].map((i) => (
                    <TripSkeleton key={i} />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
                  {trips.length > 0 ? (
                    trips.map((trip) => (
                      <TripItem key={trip.trip_id} trip={trip} />
                    ))
                  ) : (
                    <div className="col-span-full text-center py-8 sm:py-12">
                      <div className="text-muted-foreground text-base sm:text-lg">
                        <LocaleText string="noTrips" name="Trips" />
                      </div>
                      <p className="text-muted-foreground/70 text-sm mt-2">
                        <LocaleText string="searchRecommend" name="Trips" />
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Pagination */}
            {trips.length > 0 && (
              <div className="mt-6">
                <Pager />
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default AppPage;
