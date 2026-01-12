"use client";

import Footer from "@/components/custom/footer";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useState, useEffect } from "react";

const AboutPage = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlay, setIsAutoPlay] = useState(true);

  const heroImages = [
    "/about/images.jpg",
    "/about/images1.jpg",
    "/about/images3.jpg",
  ];

  const heroTexts = [
    {
      title: "Connecting people,",
      highlight: "one journey at a time",
      subtitle:
        "The story of how we're revolutionizing bus travel across Southeast Asia",
    },
    {
      title: "Making travel",
      highlight: "simple, safe & affordable",
      subtitle: "Millions of journeys made easier every year",
    },
    {
      title: "Building trust,",
      highlight: "one booking at a time",
      subtitle: "Transparency and reliability you can count on",
    },
  ];

  useEffect(() => {
    if (!isAutoPlay) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroImages.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [isAutoPlay]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % heroImages.length);
    setIsAutoPlay(false);
  };

  const prevSlide = () => {
    setCurrentSlide(
      (prev) => (prev - 1 + heroImages.length) % heroImages.length
    );
    setIsAutoPlay(false);
  };

  return (
    <div className="h-full w-full bg-white">
      {/* Hero Section with Slider */}
      <section className="relative h-screen w-full overflow-hidden flex items-center group">
        {/* Background Images Slider */}
        {heroImages.map((image, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              index === currentSlide ? "opacity-100" : "opacity-0"
            }`}
          >
            <Image
              src={image}
              alt={`Journey ${index + 1}`}
              fill
              className="object-cover"
              priority={index === 0}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/40 to-transparent"></div>
          </div>
        ))}

        {/* Content */}
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-12 w-full">
          <div className="animate-fade-in-up">
            <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-2 leading-tight">
              {heroTexts[currentSlide].title}
              <br />
              <span className="text-green-300 inline-block mt-1 sm:mt-2 animate-pulse">
                {heroTexts[currentSlide].highlight}
              </span>
            </h1>
            <p className="text-base sm:text-lg md:text-xl text-gray-100 mb-6 sm:mb-8 max-w-2xl leading-relaxed mt-4 sm:mt-6 animate-fade-in-up animation-delay-200">
              {heroTexts[currentSlide].subtitle}
            </p>
            <Button
              size="lg"
              className="bg-green-500 hover:bg-green-600 text-white font-semibold animate-fade-in-up animation-delay-300"
              asChild
            >
              <Link href="/trips" className="flex items-center gap-2">
                Book Now <ArrowRight className="w-5 h-5" />
              </Link>
            </Button>
          </div>
        </div>

        {/* Slider Controls */}
        <button
          onClick={prevSlide}
          onMouseEnter={() => setIsAutoPlay(false)}
          onMouseLeave={() => setIsAutoPlay(true)}
          className="absolute left-6 top-1/2 -translate-y-1/2 z-20 bg-white/20 hover:bg-white/40 text-white p-3 rounded-full transition-all duration-300 opacity-0 group-hover:opacity-100"
          aria-label="Previous slide"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        <button
          onClick={nextSlide}
          onMouseEnter={() => setIsAutoPlay(false)}
          onMouseLeave={() => setIsAutoPlay(true)}
          className="absolute right-6 top-1/2 -translate-y-1/2 z-20 bg-white/20 hover:bg-white/40 text-white p-3 rounded-full transition-all duration-300 opacity-0 group-hover:opacity-100"
          aria-label="Next slide"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        {/* Slider Indicators */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex gap-3">
          {heroImages.map((_, index) => (
            <button
              key={index}
              onClick={() => {
                setCurrentSlide(index);
                setIsAutoPlay(false);
              }}
              className={`transition-all duration-300 ${
                index === currentSlide
                  ? "w-8 h-2 bg-green-400"
                  : "w-2 h-2 bg-white/50 hover:bg-white"
              } rounded-full`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      </section>

      {/* Our Beginning - with fade-in animation */}
      <section className="py-12 sm:py-16 md:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-10 lg:gap-12 items-center mb-12 sm:mb-16 lg:mb-20 opacity-0 animate-fade-in">
            <div className="space-y-3 sm:space-y-4">
              <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 sm:mb-6 transform hover:text-green-600 transition-colors duration-300">
                It all started with a problem
              </h2>
              <p className="text-lg text-gray-600 mb-4 leading-relaxed">
                In 2023, our founders were frustrated. Every time they traveled
                around Asia, finding and booking bus tickets was a nightmare.
                Fragmented websites, unclear information, sketchy payment
                systems, and zero transparency.
              </p>
              <p className="text-lg text-gray-600 mb-4 leading-relaxed">
                They realized millions of people faced the same problem daily.
                So they asked: <em>"What if we could fix this?"</em>
              </p>
              <p className="text-lg text-gray-600 leading-relaxed">
                That question led to Busify—a platform built by travelers, for
                travelers. A place where booking a bus ticket is as simple as
                booking a flight. A place where you know exactly what you're
                getting.
              </p>
            </div>
            <div className="relative rounded-xl overflow-hidden shadow-2xl transform hover:scale-105 transition-transform duration-300">
              <Image
                src="/about/download2.jpg"
                alt="Team working"
                width={500}
                height={600}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-10 lg:gap-12 items-center opacity-0 animate-fade-in animation-delay-300">
            <div className="relative rounded-xl overflow-hidden shadow-2xl order-2 lg:order-1 transform hover:scale-105 transition-transform duration-300">
              <Image
                src="/about/images (1).jpg"
                alt="Happy passengers"
                width={500}
                height={600}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="order-1 lg:order-2 space-y-3 sm:space-y-4">
              <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 sm:mb-6 transform hover:text-green-600 transition-colors duration-300">
                Our first passengers
              </h2>
              <p className="text-lg text-gray-600 mb-4 leading-relaxed">
                When we launched in January 2023, we had one goal: make our
                first 100 customers extremely happy. We personally followed up
                with every booking, asked for feedback, and iterated like crazy.
              </p>
              <p className="text-lg text-gray-600 mb-4 leading-relaxed">
                Our early users became advocates. They told their friends. Their
                friends told their friends. Within 6 months, we had 10,000
                users. By the end of year one, 50,000.
              </p>
              <p className="text-lg text-gray-600 leading-relaxed">
                But what mattered most wasn't the numbers—it was the messages we
                received. Passengers thanking us for making their journey safe.
                Bus operators saying their business improved dramatically.
                Students able to visit home more often because travel became
                affordable.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* The Impact */}
      <section className="py-12 sm:py-16 md:py-20 bg-green-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-12">
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-8 sm:mb-10 lg:mb-12 text-center opacity-0 animate-fade-in">
            What we've built so far
          </h2>

          <div className="space-y-16">
            {/* Impact 1 */}
            <div className="opacity-0 animate-fade-in animation-delay-200">
              <div className="bg-white p-8 rounded-xl shadow-md mb-6 hover:shadow-lg transition-shadow duration-300 transform hover:scale-102">
                <div className="flex items-center gap-4 mb-4">
                  <div className="text-4xl font-bold text-green-600">50K+</div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900">
                      Happy Passengers
                    </h3>
                    <p className="text-gray-600">
                      Making their journeys affordable and reliable
                    </p>
                  </div>
                </div>
              </div>
              <p className="text-lg text-gray-600 leading-relaxed max-w-2xl">
                Our passengers save an average of 30% compared to other booking
                methods, while enjoying real-time tracking, instant
                confirmation, and 24/7 support. More importantly, they get peace
                of mind knowing their money is secure and their booking is
                guaranteed.
              </p>
            </div>

            {/* Impact 2 */}
            <div className="opacity-0 animate-fade-in animation-delay-300">
              <div className="bg-white p-8 rounded-xl shadow-md mb-6 hover:shadow-lg transition-shadow duration-300 transform hover:scale-102">
                <div className="flex items-center gap-4 mb-4">
                  <div className="text-4xl font-bold text-green-600">500+</div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900">
                      Bus Operators
                    </h3>
                    <p className="text-gray-600">
                      Growing their businesses with us
                    </p>
                  </div>
                </div>
              </div>
              <p className="text-lg text-gray-600 leading-relaxed max-w-2xl">
                From small family-owned bus companies to larger operations,
                operators are using Busify to reach more passengers and grow
                revenue. On average, our bus partners report a 45% increase in
                bookings. We're not just a booking platform—we're their growth
                partner.
              </p>
            </div>

            {/* Impact 3 */}
            <div className="opacity-0 animate-fade-in animation-delay-400">
              <div className="bg-white p-8 rounded-xl shadow-md mb-6 hover:shadow-lg transition-shadow duration-300 transform hover:scale-102">
                <div className="flex items-center gap-4 mb-4">
                  <div className="text-4xl font-bold text-green-600">10M+</div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900">
                      Kilometers Traveled
                    </h3>
                    <p className="text-gray-600">
                      Connecting communities across the region
                    </p>
                  </div>
                </div>
              </div>
              <p className="text-lg text-gray-600 leading-relaxed max-w-2xl">
                That's equivalent to traveling around Earth 250 times. More
                importantly, it means families are reunited, students are
                getting educated, and businesses are thriving. Every number
                represents real human connections.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Our Values */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-6 lg:px-12">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-12 text-center opacity-0 animate-fade-in">
            What we believe in
          </h2>

          <div className="grid md:grid-cols-2 gap-12">
            {[
              {
                title: "Transparency first",
                desc: "No hidden fees. No surprise charges. What you see is what you pay. We believe in building trust through honesty.",
              },
              {
                title: "Safety always",
                desc: "We verify every operator, inspect their fleets, and ensure they meet the highest standards. Your safety is non-negotiable.",
              },
              {
                title: "Community matters",
                desc: "We're not just about transactions. We're about connecting people, supporting local businesses, and strengthening communities.",
              },
              {
                title: "Continuous improvement",
                desc: "We listen to feedback and iterate constantly. Your suggestions shape our roadmap. Better today, best tomorrow.",
              },
              {
                title: "Sustainability",
                desc: "By promoting bus travel over personal vehicles, we're reducing emissions and supporting a cleaner future for all.",
              },
              {
                title: "Excellence in service",
                desc: "24/7 customer support in multiple languages. If you have a problem, we solve it. Period.",
              },
            ].map((value, index) => (
              <div
                key={index}
                className="border-l-4 border-green-500 pl-6 opacity-0 animate-fade-in hover:translate-x-2 transition-transform duration-300"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <h3 className="text-2xl font-bold text-gray-900 mb-3">
                  {value.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">{value.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Journey Ahead */}
      <section className="py-20 bg-green-50">
        <div className="max-w-6xl mx-auto px-6 lg:px-12">
          <div className="text-center mb-12 opacity-0 animate-fade-in">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              What's next
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              We're just getting started. Here's where we're heading
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                title: "Expansion into new markets",
                desc: "We're expanding to more countries and cities across South and Southeast Asia. Our vision is to be the go-to platform for every bus journey.",
              },
              {
                title: "Advanced features",
                desc: "AI-powered recommendations, dynamic pricing, group bookings, and loyalty programs that actually reward you for being a valued customer.",
              },
              {
                title: "Community initiatives",
                desc: "Programs to support education, sustainability, and economic empowerment in the communities we serve.",
              },
            ].map((item, index) => (
              <div
                key={index}
                className="bg-white p-8 rounded-xl shadow-md opacity-0 animate-fade-in hover:shadow-xl hover:scale-105 transition-all duration-300"
                style={{ animationDelay: `${index * 150}ms` }}
              >
                <h3 className="text-xl font-bold text-gray-900 mb-3">
                  {item.title}
                </h3>
                <p className="text-gray-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-green-600 to-green-700 text-white opacity-0 animate-fade-in">
        <div className="max-w-4xl mx-auto px-6 lg:px-12 text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Be part of this journey
          </h2>
          <p className="text-xl text-green-100 mb-10 max-w-2xl mx-auto">
            Whether you're looking to book your next adventure or you're a bus
            operator ready to grow, we'd love to have you with us.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              className="bg-white text-green-600 hover:bg-gray-100 font-semibold transform hover:scale-105 transition-transform duration-300"
              asChild
            >
              <Link href="/trips">Book Your Trip</Link>
            </Button>
            <Button
              size="lg"
              className="border-2 border-white bg-transparent text-white hover:bg-white/10 font-semibold transform hover:scale-105 transition-transform duration-300"
              asChild
            >
              <a href="/operator">Join as Operator</a>
            </Button>
          </div>
        </div>
      </section>

      <Footer />

      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        .animate-fade-in-up {
          animation: fadeInUp 0.8s ease-out forwards;
        }

        .animate-fade-in {
          animation: fadeIn 0.8s ease-out forwards;
        }

        .animation-delay-200 {
          animation-delay: 200ms;
        }

        .animation-delay-300 {
          animation-delay: 300ms;
        }

        .animation-delay-400 {
          animation-delay: 400ms;
        }

        .hover\:scale-102:hover {
          transform: scale(1.02);
        }
      `}</style>
    </div>
  );
};

export default AboutPage;
