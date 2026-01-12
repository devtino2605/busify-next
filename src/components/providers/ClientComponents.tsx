"use client";

import dynamic from "next/dynamic";

// Lazy load heavy components that are not critical for initial render
const FloatingChatButton = dynamic(
  () => import("@/components/custom/floating-chat-button"),
  { ssr: false }
);

const FloatingAIChatButton = dynamic(
  () => import("@/components/custom/floating-ai-chat-button"),
  { ssr: false }
);

const WebSocketProvider = dynamic(
  () =>
    import("@/lib/contexts/WebSocketContext").then((mod) => ({
      default: mod.WebSocketProvider,
    })),
  { ssr: false }
);

export default function ClientComponents({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <WebSocketProvider>
      {children}
      <FloatingChatButton />
      <FloatingAIChatButton />
    </WebSocketProvider>
  );
}
