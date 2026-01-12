import Footer from "@/components/custom/footer";
import dynamicImport from "next/dynamic";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Star, Search } from "lucide-react";
import Link from "next/link";
import HomeSearchForm from "@/components/custom/home_search_form";
import { toast } from "sonner";
import LocaleText from "@/components/custom/locale_text";
import { getTripsByRegions, getTripRoutes } from "@/lib/data/trip";

// Lazy load below-fold components for better performance
const TrustIndicators = dynamicImport(
  () => import("@/components/custom/stats/trust-indicators")
);
const WhyBusify = dynamicImport(
  () => import("@/components/custom/homepage/why-busify")
);
const VideoHeroBackground = dynamicImport(
  () => import("@/components/custom/homepage/video-hero-background")
);
const RegionTabs = dynamicImport(
  () => import("@/components/custom/homepage/region-tabs")
);
const DiscountSlider = dynamicImport(
  () => import("@/components/custom/discount_slider")
);

export const dynamic = "force-static";
export const revalidate = 3600; // Revalidate every hour

const Home = async () => {
  // Parallel data fetching for better performance
  const [trips, routesData] = await Promise.all([
    getTripsByRegions({
      callback: (msg: string) => toast.error(msg),
      localeMessage: "Failed to load trips",
    }),
    getTripRoutes({
      callback: (msg: string) => toast.info(msg),
      localeMessage: "Failed to load routes",
    }),
  ]);

  const northTrips = trips?.NORTH || [];
  const centralTrips = trips?.CENTRAL || [];
  const southTrips = trips?.SOUTH || [];

  return (
    <div className="h-full w-full">
      {/* Hero Section - Compact & Impactful with Video Background */}
      <section className="w-full relative">
        <section className="relative overflow-hidden min-h-[75vh] md:min-h-[80vh]">
          {/* Background Video with Enhanced Effects */}
          <VideoHeroBackground
            videoSrc="/video/istockphoto-1435904755-640_adpp_is.mp4"
            posterSrc="/bus-photo.jpg"
          />

          <div className="relative py-6 sm:py-8 md:py-12 z-30 min-h-[75vh] md:min-h-[80vh] flex items-center justify-center">
            <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 w-full">
              {/* Compact Header */}
              <div className="text-center mb-6 sm:mb-8 md:mb-10">
                <div className="relative group inline-block mb-2 sm:mb-3">
                  <span className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black bg-gradient-to-r from-green-400 via-emerald-400 to-green-500 bg-clip-text text-transparent drop-shadow-2xl tracking-tight">
                    Busify
                  </span>
                  {/* Enhanced glow effect */}
                  <div className="absolute -inset-2 bg-gradient-to-r from-green-400/30 to-blue-400/30 rounded-2xl blur-2xl -z-10 group-hover:blur-3xl transition-all duration-300"></div>
                </div>

                <div className="text-white space-y-1.5 sm:space-y-2 mb-4 sm:mb-6">
                  <div className="text-lg sm:text-xl md:text-2xl font-bold drop-shadow-2xl px-2">
                    <LocaleText string="slogan" name="Home" />
                  </div>
                  <div className="text-sm sm:text-base md:text-lg font-medium drop-shadow-lg text-green-100 px-2">
                    <LocaleText string="slogan2" name="Home" />
                  </div>
                </div>

                {/* Quick Value Props */}
                <div className="flex flex-wrap justify-center gap-3 sm:gap-4 md:gap-6 mb-6 sm:mb-8 px-2">
                  <Badge className="bg-white/20 backdrop-blur-sm text-white border-white/40 px-4 sm:px-4 py-2 sm:py-2 text-xs sm:text-sm font-semibold">
                    1000+ Routes
                  </Badge>
                  <Badge className="bg-white/20 backdrop-blur-sm text-white border-white/40 px-4 sm:px-4 py-2 sm:py-2 text-xs sm:text-sm font-semibold">
                    Secure Payment
                  </Badge>
                  <Badge className="bg-white/20 backdrop-blur-sm text-white border-white/40 px-4 sm:px-4 py-2 sm:py-2 text-xs sm:text-sm font-semibold">
                    Instant Booking
                  </Badge>
                </div>
              </div>

              {/* Search Form */}
              <div className="relative max-w-6xl mx-auto px-2 sm:px-0">
                <div className="absolute -inset-1 bg-gradient-to-r from-green-400 via-blue-500 to-green-400 rounded-2xl blur-lg opacity-30 animate-pulse hidden sm:block"></div>
                <Card className="p-0 relative bg-white/95 dark:bg-accent/90 backdrop-blur-2xl shadow-2xl shadow-green-500/30 border-2 border-white/40 rounded-xl sm:rounded-2xl overflow-hidden">
                  <CardContent className="relative p-3 sm:p-4 md:p-6">
                    <HomeSearchForm routes={routesData.routes} />
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>
      </section>

      {/* Trust Indicators Section */}
      <TrustIndicators />

      {/* Discount Campaigns Slider Section - Moved up for urgency */}
      <section className="py-8 sm:py-10 md:py-12 bg-gradient-to-b from-background to-secondary/30">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6">
          <div className="text-center mb-6 sm:mb-8">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground mb-2 px-2">
              <LocaleText string="discountCampaigns" name="Home" />
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground px-2">
              <LocaleText string="specialOffers" name="Home" />
            </p>
          </div>
          <DiscountSlider />
        </div>
      </section>

      {/* Trips By Regions - Main Content */}
      <section className="py-8 sm:py-10 md:py-12 lg:py-16 bg-background">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6">
          {/* Section Header */}
          <div className="text-center mb-6 sm:mb-8 md:mb-10">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground mb-2 px-2">
              Explore Trips by Region
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground px-2">
              Discover amazing destinations across Vietnam
            </p>
          </div>

          {/* Region Tabs Component */}
          <RegionTabs
            northTrips={northTrips}
            centralTrips={centralTrips}
            southTrips={southTrips}
          />

          {/* View All CTA */}
          <div className="text-center mt-8 sm:mt-10 px-2">
            <Button
              aria-label="See More Trips"
              size="lg"
              className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 w-full sm:w-auto text-sm sm:text-base min-h-[48px] px-6 py-3"
              asChild
            >
              <Link href="/trips">
                <Search className="w-5 h-5 mr-2" />
                <LocaleText string="moreTrips" name="Home" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Why Busify Section (Combined Why Choose Us + How It Works) */}
      <WhyBusify />

      {/* Testimonials Section - Compact */}
      <section className="bg-gradient-to-b from-background to-secondary/20 py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6">
          <div className="text-center mb-10">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground mb-2 px-2">
              <LocaleText string="customerReviews" name="Home" />
            </h2>
            <div className="flex flex-wrap items-center justify-center gap-2 mt-3 px-2">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={`rating-${i}`}
                    className="w-4 h-4 fill-yellow-400 text-yellow-400"
                  />
                ))}
              </div>
              <span className="font-bold text-foreground">4.8/5</span>
              <span className="text-sm text-muted-foreground">
                from 50,000+ reviews
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            <Card className="border hover:border-primary/30 bg-background shadow hover:shadow-lg transition-all duration-300">
              <CardHeader className="pb-2">
                <div className="flex items-center space-x-3">
                  <Avatar className="ring-2 ring-primary/50 w-10 h-10">
                    <AvatarImage alt="User Avatar" src="/avatar-holder.png" />
                    <AvatarFallback className="bg-gradient-to-br from-green-400 to-emerald-500 text-white text-sm font-bold">
                      JD
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className="text-sm">John Doe</CardTitle>
                    <CardDescription className="text-xs">
                      Frequent Traveler
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex mb-2">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={`testimonial1-star-${i}`}
                      className="w-3 h-3 fill-yellow-400 text-yellow-400"
                    />
                  ))}
                </div>
                <p className="text-sm text-foreground">
                  &quot;
                  <LocaleText string="review1" name="Home" />
                  !&quot;
                </p>
              </CardContent>
            </Card>

            <Card className="border hover:border-primary/30 bg-background shadow hover:shadow-lg transition-all duration-300">
              <CardHeader className="pb-2">
                <div className="flex items-center space-x-3">
                  <Avatar className="ring-2 ring-primary/50 w-10 h-10">
                    <AvatarImage alt="User Avatar" src="/avatar-holder.png" />
                    <AvatarFallback className="bg-gradient-to-br from-blue-400 to-purple-500 text-white text-sm font-bold">
                      SM
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className="text-sm">Sarah Miller</CardTitle>
                    <CardDescription className="text-xs">
                      Bus Provider Owner
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex mb-2">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={`testimonial2-star-${i}`}
                      className="w-3 h-3 fill-yellow-400 text-yellow-400"
                    />
                  ))}
                </div>
                <p className="text-sm text-foreground">
                  &quot;
                  <LocaleText string="review2" name="Home" />
                  .&quot;
                </p>
              </CardContent>
            </Card>

            <Card className="border hover:border-primary/30 bg-background shadow hover:shadow-lg transition-all duration-300">
              <CardHeader className="pb-2">
                <div className="flex items-center space-x-3">
                  <Avatar className="ring-2 ring-primary/50 w-10 h-10">
                    <AvatarImage alt="User Avatar" src="/avatar-holder.png" />
                    <AvatarFallback className="bg-gradient-to-br from-orange-400 to-red-500 text-white text-sm font-bold">
                      MJ
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className="text-sm">Mike Johnson</CardTitle>
                    <CardDescription className="text-xs">
                      Regular Commuter
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex mb-2">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={`testimonial3-star-${i}`}
                      className="w-3 h-3 fill-yellow-400 text-yellow-400"
                    />
                  ))}
                </div>
                <p className="text-sm text-foreground">
                  &quot;
                  <LocaleText string="review3" name="Home" />
                  &quot;
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* FAQ Section - Compact, only 4 questions */}
      <section className="py-12 bg-background">
        <div className="max-w-3xl mx-auto px-3 sm:px-4 md:px-6">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-center text-primary mb-8 px-2">
            <LocaleText string="frequentlyAskedQuestions" name="Home" />
          </h2>

          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="item-1">
              <AccordionTrigger className="text-sm md:text-base py-4 hover:no-underline">
                How do I book a bus ticket?
              </AccordionTrigger>
              <AccordionContent className="text-sm md:text-base pb-4">
                Simply search for your route, select your preferred bus and
                time, choose your seats, and complete the payment. You&apos;ll
                receive an e-ticket immediately via email.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-2">
              <AccordionTrigger className="text-sm md:text-base py-4 hover:no-underline">
                What payment methods do you accept?
              </AccordionTrigger>
              <AccordionContent className="text-sm md:text-base pb-4">
                We accept all major credit cards, debit cards, mobile wallets
                (MoMo, ZaloPay), and bank transfers. All payments are processed
                securely.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-3">
              <AccordionTrigger className="text-sm md:text-base py-4 hover:no-underline">
                Can I cancel or modify my booking?
              </AccordionTrigger>
              <AccordionContent className="text-sm md:text-base pb-4">
                Yes, you can cancel or modify your booking up to a certain time
                before departure (varies by provider). Cancellation fees may
                apply.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-4">
              <AccordionTrigger className="text-sm md:text-base py-4 hover:no-underline">
                How can I become a bus provider partner?
              </AccordionTrigger>
              <AccordionContent className="text-sm md:text-base pb-4">
                Click on &quot;Become a Partner&quot; and fill out our
                application form. We&apos;ll review your credentials and help
                you set up your services on the platform.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Home;
