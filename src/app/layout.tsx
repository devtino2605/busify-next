import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Header from "@/components/custom/navigation/header";
import { Toaster } from "sonner";
import SessionProviderWrapper from "@/components/providers/SessionProvider";
// import "./globals.css";
import PreferencesProvider from "@/components/providers/PreferencesProvider";
import { NextIntlClientProvider } from "next-intl";
import TripFilterProvider from "@/components/providers/TripFilterProvider";
import { ThemeProvider } from "next-themes";
import FloatingChatButton from "@/components/custom/floating-chat-button";
import FloatingAIChatButton from "@/components/custom/floating-ai-chat-button";
import { WebSocketProvider } from "@/lib/contexts/WebSocketContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Busify",
  description: "All in one platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta
          name="description"
          content="All in one platform for bus ticket booking and management"
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <NextIntlClientProvider>
          <PreferencesProvider>
            <ThemeProvider
              attribute="class"
              defaultTheme="system"
              enableSystem
              storageKey="theme"
              disableTransitionOnChange
            >
              <TripFilterProvider>
                <SessionProviderWrapper>
                  <WebSocketProvider>
                    <Header />
                    <main className="flex flex-col gap-[32px] row-start-2 items-center sm:items-start">
                      {children}
                    </main>
                    <footer className="row-start-3 flex gap-[24px] flex-wrap items-center justify-center"></footer>
                    <Toaster />
                    <FloatingChatButton />
                    {/* <FloatingAIChatButton /> */}
                  </WebSocketProvider>
                </SessionProviderWrapper>
              </TripFilterProvider>
            </ThemeProvider>
          </PreferencesProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
