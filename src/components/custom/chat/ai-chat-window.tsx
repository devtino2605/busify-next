/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  X,
  Send,
  Loader2,
  Bot,
  User,
  Sparkles,
  RefreshCw,
  Maximize2,
  Minimize2,
} from "lucide-react";
import { useState, useEffect, useRef, useCallback, useMemo, memo } from "react";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useTranslations } from "next-intl";

interface AIChatWindowProps {
  onCloseAction: () => void;
  onNewMessageAction?: () => void;
}

// Response from /api/ai-chat/send
interface AIMessageResponse {
  id: number;
  message: string;
  role: "USER" | "ASSISTANT";
  timestamp: string;
  shouldTransferToHuman: boolean;
  transferReason: string | null;
  aiSource: string | null;
  sessionId?: string; // Session ID trả về từ backend
}

// Response from /api/ai-chat/history
interface AIHistoryResponse {
  userEmail: string;
  totalMessages: number;
  messages: AIMessageResponse[];
  sessionId?: string; // Session ID của đoạn chat
}

interface DisplayMessage {
  text: string;
  isUser: boolean;
  timestamp: Date;
  sender: string;
  isFromAI: boolean;
}

// Memoized message component to prevent re-renders
const MessageItem = memo(function MessageItem({
  msg,
  youLabel,
}: {
  msg: DisplayMessage;
  youLabel: string;
}) {
  return (
    <div
      className={`flex flex-col ${msg.isUser ? "items-end" : "items-start"}`}
    >
      <div
        className={`max-w-[80%] rounded-lg p-3 ${
          msg.isUser
            ? "bg-blue-500 text-white"
            : "bg-gradient-to-r from-gray-100 to-blue-50 text-gray-800 border border-blue-100"
        }`}
      >
        {!msg.isUser && (
          <div className="flex items-center space-x-1 mb-1">
            <Bot className="h-3 w-3 text-blue-500" />
            <p className="text-xs font-bold text-blue-600">AI Bot</p>
          </div>
        )}
        {msg.isUser && (
          <div className="flex items-center justify-end space-x-1 mb-1">
            <p className="text-xs font-bold text-blue-100">{youLabel}</p>
            <User className="h-3 w-3 text-blue-100" />
          </div>
        )}
        {msg.isUser ? (
          <p className="text-sm leading-relaxed whitespace-pre-wrap">
            {msg.text}
          </p>
        ) : (
          <div className="text-sm leading-relaxed prose prose-sm max-w-none prose-p:my-1 prose-ul:my-1 prose-li:my-0.5 prose-strong:text-blue-700 prose-table:text-xs prose-th:bg-blue-100 prose-th:px-2 prose-th:py-1 prose-td:px-2 prose-td:py-1 prose-table:border prose-th:border prose-td:border prose-img:rounded-lg prose-img:max-h-48 prose-img:w-auto prose-img:my-2 overflow-x-auto">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {msg.text}
            </ReactMarkdown>
          </div>
        )}
      </div>
      <span className="text-xs text-gray-400 px-1 pt-1">
        {msg.timestamp.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })}
      </span>
    </div>
  );
});

export function AIChatWindow({
  onCloseAction,
  onNewMessageAction,
}: AIChatWindowProps) {
  const t = useTranslations("Chat");
  const tCommon = useTranslations("Common");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<DisplayMessage[]>([]);
  const [isExpanded, setIsExpanded] = useState(false);
  const [currentSessionId, setCurrentSessionId] = useState<string>("");
  const { data: session } = useSession();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isInitialLoad = useRef(true);

  const scrollToBottom = (instant = false) => {
    messagesEndRef.current?.scrollIntoView({
      behavior: instant ? "instant" : "smooth",
    });
  };

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (messages.length > 0) {
      // Scroll instantly on initial load, smooth on subsequent updates
      scrollToBottom(isInitialLoad.current);
      isInitialLoad.current = false;
    }
  }, [messages]);

  // Load latest session history or start new conversation
  const loadLatestOrStartNew = async () => {
    if (!session?.user?.accessToken) return;

    setLoading(true);
    try {
      // Try to load latest session history
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}api/ai-chat/history/latest-session`,
        {
          headers: {
            Authorization: `Bearer ${session.user.accessToken}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        const historyData: AIHistoryResponse = data.result;

        if (
          historyData?.messages &&
          historyData.messages.length > 0 &&
          historyData.sessionId
        ) {
          // Có history, load lại session cuối cùng
          const formattedHistory = historyData.messages.map((msg) => ({
            text: msg.message,
            isUser: msg.role === "USER",
            timestamp: new Date(msg.timestamp),
            sender:
              msg.role === "USER"
                ? session.user?.email || "User"
                : "AI Assistant",
            isFromAI: msg.role === "ASSISTANT",
          }));
          setMessages(formattedHistory);
          setCurrentSessionId(historyData.sessionId);
          console.log(
            `✅ Loaded latest session: ${historyData.sessionId} with ${historyData.messages.length} messages`
          );
        } else {
          // Chưa có history, tạo conversation mới
          await startNewConversation();
        }
      } else {
        // Lỗi khi load, tạo conversation mới
        await startNewConversation();
      }
    } catch (error) {
      console.error("Failed to load latest session:", error);
      // Lỗi, tạo conversation mới
      await startNewConversation();
    } finally {
      setLoading(false);
    }
  };

  // Start new AI conversation
  const startNewConversation = async () => {
    if (!session?.user?.accessToken) return;

    // Không tạo sessionId ở client nữa, sẽ lấy từ backend response
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}api/ai-chat/start`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${session.user.accessToken}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        const welcomeMessage: AIMessageResponse = data.result;

        if (welcomeMessage) {
          // Lưu sessionId từ response
          if (welcomeMessage.sessionId) {
            setCurrentSessionId(welcomeMessage.sessionId);
            console.log(`✅ Started new session: ${welcomeMessage.sessionId}`);
          }

          // Add welcome message from AI
          setMessages([
            {
              text: welcomeMessage.message,
              isUser: false,
              timestamp: new Date(welcomeMessage.timestamp),
              sender: "AI Assistant",
              isFromAI: true,
            },
          ]);
        }
      }
    } catch (error) {
      console.error("Failed to start new AI conversation:", error);
      toast.error(t("initError"));
    }
  };

  // Handle starting a new conversation manually
  const handleNewConversation = async () => {
    setLoading(true);
    setMessages([]); // Clear current messages
    isInitialLoad.current = true; // Reset to scroll instantly for new conversation
    await startNewConversation();
    setLoading(false);
  };

  // Initialize when component mounts and session is available
  useEffect(() => {
    if (session?.user?.accessToken) {
      // Load session cuối cùng hoặc tạo mới
      loadLatestOrStartNew();
    }
  }, [session?.user?.accessToken]);

  // Send message to AI
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !session || loading) return;

    const currentMessage = message;
    setMessage(""); // Clear input immediately

    // Add user message to UI
    const userMessage: DisplayMessage = {
      text: currentMessage,
      isUser: true,
      timestamp: new Date(),
      sender: session.user?.email || "User",
      isFromAI: false,
    };
    setMessages((prev) => [...prev, userMessage]);

    setLoading(true);

    try {
      // Send via REST API (matching backend endpoint)
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}api/ai-chat/send`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${session.user.accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            message: currentMessage,
            sessionId: currentSessionId,
          }),
        }
      );

      if (response.ok) {
        const data = await response.json();
        const aiResponse: AIMessageResponse = data.result;

        if (aiResponse) {
          // Cập nhật sessionId nếu có (trường hợp backend tạo sessionId mới)
          if (
            aiResponse.sessionId &&
            aiResponse.sessionId !== currentSessionId
          ) {
            setCurrentSessionId(aiResponse.sessionId);
            console.log(`✅ Updated sessionId: ${aiResponse.sessionId}`);
          }

          // Add AI response
          setMessages((prev) => [
            ...prev,
            {
              text: aiResponse.message,
              isUser: false,
              timestamp: new Date(aiResponse.timestamp),
              sender: "AI Assistant",
              isFromAI: true,
            },
          ]);

          // Check if should transfer to human
          if (aiResponse.shouldTransferToHuman && aiResponse.transferReason) {
            toast.info(
              t("transferToHuman", { reason: aiResponse.transferReason })
            );
          }
        }
      } else {
        throw new Error("Failed to send message");
      }
    } catch (error) {
      console.error("Error sending message to AI:", error);
      toast.error(t("sendError"));
      // Restore message if sending failed
      setMessage(currentMessage);
    } finally {
      setLoading(false);
    }
  };

  if (!session) {
    return (
      <div className="fixed inset-4 sm:inset-auto sm:bottom-48 sm:right-6 sm:w-80 sm:h-96 bg-white rounded-lg shadow-xl flex flex-col border border-gray-200 z-50 items-center justify-center p-4 text-center">
        <div className="mb-4">
          <Bot className="h-12 w-12 text-blue-500 mx-auto mb-2" />
          <h3 className="font-semibold mb-2">{t("aiAssistant")}</h3>
        </div>
        <p className="text-sm text-gray-600 mb-4">{t("loginToChat")}</p>
        <Button onClick={onCloseAction}>{tCommon("understood")}</Button>
      </div>
    );
  }

  return (
    <div
      className={`fixed bg-white rounded-lg shadow-xl flex flex-col border border-gray-200 z-50 transition-[width,height,inset] duration-300 ease-in-out ${
        isExpanded
          ? "inset-2 sm:inset-auto sm:bottom-4 sm:right-4 sm:w-[600px] sm:h-[80vh] sm:max-h-[700px]"
          : "inset-4 sm:inset-auto sm:bottom-48 sm:right-6 sm:w-80 sm:h-96"
      }`}
    >
      {/* Header */}
      <div className="p-3 border-b bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-t-lg flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Bot className="h-5 w-5" />
          <h3 className="font-semibold">{t("aiAssistant")}</h3>
          <Sparkles className="h-4 w-4 text-yellow-300" />
        </div>
        <div className="flex items-center space-x-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleNewConversation}
            disabled={loading}
            className="hover:bg-white/20 text-white"
            title={tCommon("newConversation")}
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsExpanded(!isExpanded)}
            className="hover:bg-white/20 text-white"
            title={isExpanded ? tCommon("minimize") : tCommon("expand")}
          >
            {isExpanded ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={onCloseAction}
            className="hover:bg-white/20 text-white"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {loading && messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <Loader2 className="h-8 w-8 animate-spin text-blue-500 mx-auto mb-2" />
              <p className="text-sm text-gray-600">{t("aiInitializing")}</p>
            </div>
          </div>
        ) : (
          messages.map((msg, index) => (
            <MessageItem key={index} msg={msg} youLabel={tCommon("you")} />
          ))
        )}

        {loading && messages.length > 0 && (
          <div className="flex items-start">
            <div className="bg-gradient-to-r from-gray-100 to-blue-50 rounded-lg p-3 border border-blue-100">
              <div className="flex items-center space-x-1 mb-1">
                <Bot className="h-3 w-3 text-blue-500" />
                <p className="text-xs font-bold text-blue-600">{t("aiBot")}</p>
              </div>
              <div className="flex items-center space-x-1">
                <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
                <span className="text-sm text-gray-600">{t("aiThinking")}</span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSendMessage} className="p-3 border-t">
        <div className="flex gap-2 items-end">
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => {
              // Enter to send, Shift+Enter or Ctrl+Enter to new line
              if (e.key === "Enter" && !e.shiftKey && !e.ctrlKey) {
                e.preventDefault();
                if (message.trim() && !loading && session) {
                  handleSendMessage(e);
                }
              }
            }}
            placeholder={t("aiPlaceholder")}
            className="flex-1 min-h-[40px] max-h-[120px] resize-none"
            disabled={loading || !session}
            rows={1}
          />
          <Button
            type="submit"
            size="icon"
            disabled={loading || !message.trim() || !session}
            className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
